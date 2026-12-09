-- Save the Date en After Wedding krijgen een openingsanimatie (envelop of doorkijk), met de naam van de gast erop.
-- Deze migratie voegt alleen iets toe en is terugwaarts compatibel: oudere code leest dezelfde kolommen als eerst.

-- 1. De gekozen animatie ("envelope", "reveal" of "none") gaat mee in de config die een gast te zien krijgt.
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
      'palette', m.config -> 'palette',
      'animation', e.config -> 'animation'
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

-- 2. De voornaam en introducé van de gast achter een persoonlijke link, voor de naam op de envelop of doorkijk.
-- Alleen via de persoonlijke link van een gast; een groepslink geeft niets terug.
create or replace function public.public_extra_guest(p_token text)
returns table (first_name text, plus_one_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select g.first_name, g.plus_one_name
  from public.guests g
  where (g.std_token = p_token or g.after_token = p_token) and public.owner_has_access(g.owner_id)
  limit 1;
$$;

revoke all on function public.public_extra_guest(text) from public;
grant execute on function public.public_extra_guest(text) to anon, authenticated;
