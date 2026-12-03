-- Wensenlijst: cadeaus die het bruidspaar graag wil krijgen, met een eigen deelbare link (/w/[token]).
-- Deze migratie voegt alleen iets toe. Thema, kleuren, namen en datum komen uit de trouwuitnodiging.

create table public.wishlists (
  owner_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  -- Eigen onraadbaar token: bewust niet dat van de uitnodiging, zodat de ene link niet de andere verraadt.
  token text not null unique default replace(gen_random_uuid()::text, '-', ''),
  title text not null default 'Onze cadeauwensen' check (char_length(btrim(title)) between 1 and 80),
  intro text not null default 'Het mooiste cadeau is dat je erbij bent. Wil je ons toch iets geven? Hier staan een paar wensen.'
    check (char_length(intro) <= 600),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.wishlists (owner_id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 600),
  price_cents integer check (price_cents between 0 and 100000000),
  url text not null default '' check (url = '' or (url ~* '^https?://' and char_length(url) <= 2000)),
  image_url text not null default '' check (image_url = '' or (image_url ~* '^https://' and char_length(image_url) <= 400)),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index wishlist_items_owner_idx on public.wishlist_items (owner_id, position, created_at);

alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
revoke all on public.wishlists from anon;
revoke all on public.wishlist_items from anon;

-- Alleen je eigen wensenlijst. Aanmaken of wijzigen kan pas als de trouwuitnodiging bestaat.
create policy "own wishlist" on public.wishlists
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.invitations i where i.owner_id = (select auth.uid()))
  );

create policy "own wishlist items" on public.wishlist_items
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create trigger wishlists_set_updated_at
  before update on public.wishlists
  for each row execute function public.invitations_set_updated_at();
create trigger wishlist_items_set_updated_at
  before update on public.wishlist_items
  for each row execute function public.invitations_set_updated_at();

-- Maximaal 100 cadeaus per lijst.
create or replace function public.wishlist_items_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.wishlist_items where owner_id = new.owner_id) >= 100 then
    raise exception 'wishlist_full';
  end if;
  return new;
end;
$$;
create trigger wishlist_items_limit
  before insert on public.wishlist_items
  for each row execute function public.wishlist_items_limit();

-- Wat een gast zonder account te zien krijgt. Net als bij de uitnodiging alleen als de eigenaar toegang heeft.
-- Uit de trouwuitnodiging gaan alleen namen, datum, tijd, plaats, kleur, de foto van het beginscherm en de
-- afsluiting mee.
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
        'priceCents', i.price_cents, 'url', i.url, 'imageUrl', i.image_url
      ) order by i.position, i.created_at)
      from public.wishlist_items i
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

revoke all on function public.public_wishlist(text) from public;
grant execute on function public.public_wishlist(text) to anon, authenticated;

-- Nodig om eigen foto's weer te kunnen verwijderen: Storage moet het bestand eerst mogen zien.
-- (Openbaar bekijken via de publieke URL blijft zoals het was.)
create policy "own photos select" on storage.objects
  for select to authenticated
  using (bucket_id = 'invitation-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
