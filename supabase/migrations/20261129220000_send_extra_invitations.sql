-- Save the Date en After Wedding versturen. Deze migratie voegt alleen iets toe.
--
-- Elke gast en groep krijgt per pagina een eigen onraadbaar token. Bewust niet hetzelfde token als van de
-- trouwuitnodiging: wie alleen een Save the Date heeft, mag daaruit niet de link naar de (misschien nog
-- onaffe) trouwuitnodiging kunnen maken. De pagina staat op dezelfde route /u/[token].
alter table public.guests
  add column if not exists std_token text not null default replace(gen_random_uuid()::text, '-', ''),
  add column if not exists after_token text not null default replace(gen_random_uuid()::text, '-', ''),
  add column if not exists std_sent boolean not null default false,
  add column if not exists after_sent boolean not null default false;
alter table public.guest_groups
  add column if not exists std_token text not null default replace(gen_random_uuid()::text, '-', ''),
  add column if not exists after_token text not null default replace(gen_random_uuid()::text, '-', '');

create unique index if not exists guests_std_token_key on public.guests (std_token);
create unique index if not exists guests_after_token_key on public.guests (after_token);
create unique index if not exists guest_groups_std_token_key on public.guest_groups (std_token);
create unique index if not exists guest_groups_after_token_key on public.guest_groups (after_token);

-- Eigen begeleidend bericht (WhatsApp/mail) per pagina; leeg = de voorbeeldtekst.
alter table public.extra_invitations
  add column if not exists invite_message text check (char_length(invite_message) <= 2000);

-- Wat een gast zonder account te zien krijgt. Alleen als de eigenaar toegang heeft en de pagina is opgeslagen.
-- Uit de trouwuitnodiging gaan alleen namen, datum, tijd, plaats en kleur mee (niet de blokken), en van de
-- eigen pagina alleen de blokken die aan staan.
create or replace function public.public_extra_invitation(p_token text)
returns table (kind text, theme_slug text, config jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  with hit as (
    select g.owner_id, 'save_the_date'::text as kind from public.guests g where g.std_token = p_token
    union all
    select g.owner_id, 'after_wedding' from public.guests g where g.after_token = p_token
    union all
    select gr.owner_id, 'save_the_date' from public.guest_groups gr where gr.std_token = p_token
    union all
    select gr.owner_id, 'after_wedding' from public.guest_groups gr where gr.after_token = p_token
  )
  select
    h.kind,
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
        select jsonb_agg(b.value order by b.ord)
        from jsonb_array_elements(
          case when jsonb_typeof(e.config -> 'blocks') = 'array' then e.config -> 'blocks' else '[]'::jsonb end
        ) with ordinality as b(value, ord)
        where b.value -> 'enabled' is distinct from 'false'::jsonb
      ), '[]'::jsonb)
    )
  from hit h
  join public.extra_invitations e on e.owner_id = h.owner_id and e.kind = h.kind
  cross join lateral (
    select i.theme_slug, i.config from public.invitations i
    where i.owner_id = h.owner_id
    order by i.created_at asc
    limit 1
  ) m
  where public.owner_has_access(h.owner_id)
  limit 1;
$$;

revoke all on function public.public_extra_invitation(text) from public;
grant execute on function public.public_extra_invitation(text) to anon, authenticated;
