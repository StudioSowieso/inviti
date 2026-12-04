-- Wensenlijst: gasten kunnen een cadeau afvinken nadat ze hun e-mailadres hebben ingevuld.
-- Het bruidspaar ziet alleen dat een cadeau is afgevinkt, nooit door wie. Deze migratie voegt alleen iets toe.

create table public.wishlist_claims (
  item_id uuid primary key references public.wishlist_items (id) on delete cascade,
  email text not null check (char_length(email) between 3 and 254),
  -- Openbaar kenmerk van dit vinkje, zodat de browser van de gast zijn eigen vinkje herkent.
  claim_id uuid not null unique default gen_random_uuid(),
  -- Alleen bekend bij de browser die het cadeau afvinkte; nodig om het weer terug te draaien.
  release_code uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);

-- Bewust zonder policies en zonder rechten: niemand leest of schrijft deze tabel rechtstreeks, ook het
-- bruidspaar niet. Alles loopt via de functies hieronder, en geen daarvan geeft een e-mailadres terug.
alter table public.wishlist_claims enable row level security;
revoke all on public.wishlist_claims from anon, authenticated;

-- Gast vinkt een cadeau af. Het antwoord op een al afgevinkt cadeau is altijd 'taken', welk adres er ook
-- wordt ingevuld: zo valt niet te raden wie het was.
create or replace function public.claim_wish(p_token text, p_item uuid, p_email text)
returns table (status text, claim_id uuid, release_code uuid)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
begin
  if char_length(v_email) > 254 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$' then
    return query select 'invalid_email'::text, null::uuid, null::uuid;
    return;
  end if;
  if not exists (
    select 1 from public.wishlists w
    join public.wishlist_items i on i.owner_id = w.owner_id
    where w.token = p_token and i.id = p_item and public.owner_has_access(w.owner_id)
  ) then
    return query select 'not_found'::text, null::uuid, null::uuid;
    return;
  end if;
  return query
    insert into public.wishlist_claims as c (item_id, email) values (p_item, v_email)
    on conflict (item_id) do nothing
    returning 'ok'::text, c.claim_id, c.release_code;
  if not found then
    return query select 'taken'::text, null::uuid, null::uuid;
  end if;
end;
$$;

-- Gast draait het eigen vinkje terug. Alleen met de geheime code uit de browser; bewust niet met het
-- e-mailadres, want dan kan iemand adressen uitproberen om te zien wie iets heeft afgevinkt.
create or replace function public.undo_wish_claim(p_item uuid, p_code uuid)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with gone as (
    delete from public.wishlist_claims where item_id = p_item and release_code = p_code returning 1
  )
  select exists (select 1 from gone);
$$;

-- Bruidspaar: welke eigen cadeaus zijn afgevinkt (alleen dat, niet door wie of wanneer).
create or replace function public.my_wishlist_claimed()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select c.item_id from public.wishlist_claims c
  join public.wishlist_items i on i.id = c.item_id
  where i.owner_id = (select auth.uid());
$$;

-- Bruidspaar: een eigen cadeau weer vrijgeven (bijvoorbeeld na een vergissing of grap).
create or replace function public.release_my_wish(p_item uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.wishlist_claims c
  using public.wishlist_items i
  where c.item_id = p_item and i.id = c.item_id and i.owner_id = (select auth.uid());
$$;

revoke all on function public.claim_wish(text, uuid, text) from public;
revoke all on function public.undo_wish_claim(uuid, uuid) from public;
revoke all on function public.my_wishlist_claimed() from public, anon;
revoke all on function public.release_my_wish(uuid) from public, anon;
grant execute on function public.claim_wish(text, uuid, text) to anon, authenticated;
grant execute on function public.undo_wish_claim(uuid, uuid) to anon, authenticated;
grant execute on function public.my_wishlist_claimed() to authenticated;
grant execute on function public.release_my_wish(uuid) to authenticated;

-- De gastpagina krijgt per cadeau mee of het is afgevinkt.
create or replace function public.public_wishlist(p_token text)
returns table (theme_slug text, config jsonb, title text, intro text, items jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select
    m.theme_slug,
    jsonb_strip_nulls(jsonb_build_object(
      'partner1', m.config -> 'partner1',
      'partner2', m.config -> 'partner2',
      'date', m.config -> 'date',
      'time', m.config -> 'time',
      'city', m.config -> 'city',
      'palette', m.config -> 'palette'
    )) || jsonb_build_object(
      'blocks', coalesce((
        select jsonb_agg(
          case when b.value ->> 'type' = 'hero'
            then jsonb_strip_nulls(jsonb_build_object('type', 'hero', 'photo', b.value -> 'photo'))
            else b.value
          end)
        from jsonb_array_elements(
          case when jsonb_typeof(m.config -> 'blocks') = 'array' then m.config -> 'blocks' else '[]'::jsonb end
        ) as b(value)
        where b.value ->> 'type' in ('hero', 'footer')
      ), '[]'::jsonb)
    ),
    w.title,
    w.intro,
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id, 'name', i.name, 'description', i.description,
        'priceCents', i.price_cents, 'url', i.url, 'imageUrl', i.image_url,
        'claimId', c.claim_id
      ) order by i.position, i.created_at)
      from public.wishlist_items i
      left join public.wishlist_claims c on c.item_id = i.id
      where i.owner_id = w.owner_id
    ), '[]'::jsonb)
  from public.wishlists w
  cross join lateral (
    select i.theme_slug, i.config from public.invitations i
    where i.owner_id = w.owner_id
    order by i.created_at asc
    limit 1
  ) m
  where w.token = p_token and public.owner_has_access(w.owner_id);
$$;

