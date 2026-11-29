-- Online RSVP: gasten reageren zonder account via hun persoonlijke link of via de groepslink.
--
-- Veiligheid: bezoekers krijgen geen toegang tot de tabel `guests`. Alles loopt via twee functies die
-- eerst het onraadbare token controleren. Via een groepslink moet de gast zijn eigen naam typen: de
-- namen van andere groepsleden worden nooit teruggegeven, dieetwensen ook niet, en een reactie die er
-- al is kan via de groepslink niet worden overschreven (wel via de persoonlijke link).

alter table public.guests
  -- Neemt de gast de genodigde (+1) mee? null = geen +1 of nog niet gereageerd.
  add column if not exists rsvp_plus_one boolean,
  -- Wat de gast zelf als dieetwens invulde. `dietary` blijft de waarde die het bruidspaar ziet.
  add column if not exists rsvp_dietary text;

-- Naam vergelijken zonder op hoofdletters, accenten, streepjes of extra spaties te letten.
create or replace function public.rsvp_name_key(p_name text)
returns text
language sql
immutable
set search_path = ''
as $$
  select btrim(regexp_replace(
    translate(lower(coalesce(p_name, '')), 'áàâäãåéèêëíìîïóòôöõúùûüýÿçñ', 'aaaaaaeeeeiiiiooooouuuuyycn'),
    '[^[:alnum:]]+', ' ', 'g'));
$$;
revoke all on function public.rsvp_name_key(text) from public, anon, authenticated;

-- Intern: welke gast hoort bij dit token (en bij een groepslink bij deze naam)?
create or replace function public.rsvp_resolve(p_token text, p_name text)
returns table (status text, via text, guest_id uuid)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_group uuid;
  v_key text := public.rsvp_name_key(p_name);
  v_ids uuid[];
begin
  select g.id into v_id from public.guests g
   where g.invite_token = p_token and public.owner_has_access(g.owner_id);
  if v_id is not null then
    return query select 'ok'::text, 'personal'::text, v_id;
    return;
  end if;

  select gr.id into v_group from public.guest_groups gr
   where gr.invite_token = p_token and public.owner_has_access(gr.owner_id);
  if v_group is null then
    return query select 'invalid'::text, null::text, null::uuid;
    return;
  end if;
  if v_key = '' then
    return query select 'need_name'::text, 'group'::text, null::uuid;
    return;
  end if;

  -- Voor- en achternaam moeten allebei kloppen (staat er geen achternaam in de lijst, dan alleen de voornaam).
  select array_agg(g.id) into v_ids from public.guests g
   where g.group_id = v_group
     and public.rsvp_name_key(g.first_name || ' ' || coalesce(g.last_name, '')) = v_key;

  if v_ids is null then
    return query select 'not_found'::text, 'group'::text, null::uuid;
  elsif cardinality(v_ids) > 1 then
    return query select 'ambiguous'::text, 'group'::text, null::uuid;
  else
    return query select 'ok'::text, 'group'::text, v_ids[1];
  end if;
end;
$$;
revoke all on function public.rsvp_resolve(text, text) from public, anon, authenticated;

-- Wat het formulier nodig heeft om te beginnen.
create or replace function public.public_rsvp_lookup(p_token text, p_name text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r record;
  g public.guests%rowtype;
begin
  select * into r from public.rsvp_resolve(p_token, p_name);
  if r.status <> 'ok' then
    return jsonb_build_object('status', r.status, 'via', r.via);
  end if;
  select * into g from public.guests where id = r.guest_id;
  if r.via = 'group' and g.rsvp_response is not null then
    return jsonb_build_object('status', 'already', 'via', r.via);
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'via', r.via,
    'firstName', g.first_name,
    'plusOneName', nullif(btrim(coalesce(g.plus_one_name, '')), ''),
    -- Eerdere antwoorden alleen terug via de persoonlijke link.
    'response', case when r.via = 'personal' then g.rsvp_response end,
    'plusOne', case when r.via = 'personal' then g.rsvp_plus_one end,
    'dietary', case when r.via = 'personal' then g.rsvp_dietary end
  );
end;
$$;
revoke all on function public.public_rsvp_lookup(text, text) from public;
grant execute on function public.public_rsvp_lookup(text, text) to anon, authenticated;

-- De reactie opslaan.
create or replace function public.public_rsvp_submit(
  p_token text,
  p_name text,
  p_attending boolean,
  p_plus_one boolean default null,
  p_dietary text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r record;
  v_answer text;
  v_diet text;
begin
  if p_attending is null then
    return jsonb_build_object('status', 'invalid');
  end if;
  select * into r from public.rsvp_resolve(p_token, p_name);
  if r.status <> 'ok' then
    return jsonb_build_object('status', r.status, 'via', r.via);
  end if;

  v_answer := case when p_attending then 'attending' else 'declined' end;
  v_diet := case when p_attending then nullif(btrim(left(coalesce(p_dietary, ''), 300)), '') end;

  update public.guests g set
    rsvp_response = v_answer,
    rsvp_status = v_answer,
    rsvp_responded_at = now(),
    rsvp_plus_one = case
      when nullif(btrim(coalesce(g.plus_one_name, '')), '') is null then null
      else p_attending and coalesce(p_plus_one, false)
    end,
    -- Een nieuwe dieetwens van de gast gaat voor. Laat de gast het leeg, dan blijft een notitie van het
    -- bruidspaar staan; alleen een eerder door de gast zelf ingevulde wens wordt dan gewist.
    dietary = case
      when v_diet is not null then v_diet
      when g.dietary is not distinct from g.rsvp_dietary then null
      else g.dietary
    end,
    rsvp_dietary = v_diet
  where g.id = r.guest_id
    and (r.via = 'personal' or g.rsvp_response is null);

  if not found then
    return jsonb_build_object('status', 'already', 'via', r.via);
  end if;
  return jsonb_build_object('status', 'ok', 'via', r.via);
end;
$$;
revoke all on function public.public_rsvp_submit(text, text, boolean, boolean, text) from public;
grant execute on function public.public_rsvp_submit(text, text, boolean, boolean, text) to anon, authenticated;
