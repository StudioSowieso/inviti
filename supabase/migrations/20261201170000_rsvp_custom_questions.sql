-- Eigen RSVP-vragen: het bruidspaar bepaalt welke vragen gasten krijgen (zie `rsvpQuestions` in
-- `invitations.config`). De antwoorden van de gast komen per gast in `guests.rsvp_answers`.
--
-- Een antwoord wordt opgeslagen als { "<vraag-id>": { "q": "<vraag zoals die toen was>", "a": "<antwoord>" } }.
-- De vraagtekst halen we hier uit de instellingen van de organisator, niet van de gast. Zo blijven de antwoorden
-- leesbaar (en exporteerbaar) als de vraag later wordt aangepast of verwijderd. De gast kan alleen vragen
-- beantwoorden die bij zijn uitnodiging horen; bij een keuzevraag moet het antwoord een van de opties zijn.
--
-- Terugwaarts compatibel: `p_answers` is optioneel, dus de bestaande aanroep van het formulier blijft werken.

alter table public.guests
  add column if not exists rsvp_answers jsonb not null default '{}'::jsonb;

-- Wat het formulier nodig heeft om te beginnen; nu ook de eerdere antwoorden op de eigen vragen (alleen via de persoonlijke link).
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
    'dietary', case when r.via = 'personal' then g.rsvp_dietary end,
    'answers', case
      when r.via = 'personal' then
        (select coalesce(jsonb_object_agg(e.key, e.value ->> 'a'), '{}'::jsonb) from jsonb_each(g.rsvp_answers) as e)
      end
  );
end;
$$;
revoke all on function public.public_rsvp_lookup(text, text) from public;
grant execute on function public.public_rsvp_lookup(text, text) to anon, authenticated;

-- De reactie opslaan, nu met antwoorden op de eigen vragen.
drop function if exists public.public_rsvp_submit(text, text, boolean, boolean, text);

create or replace function public.public_rsvp_submit(
  p_token text,
  p_name text,
  p_attending boolean,
  p_plus_one boolean default null,
  p_dietary text default null,
  p_answers jsonb default null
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
  v_owner uuid;
  v_questions jsonb;
  v_clean jsonb := '{}'::jsonb;
  q jsonb;
  v_id text;
  v_val text;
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

  -- Alleen antwoorden op vragen die het bruidspaar echt heeft ingesteld; de vraagtekst komt van hen.
  if p_attending and p_answers is not null and jsonb_typeof(p_answers) = 'object' then
    select g.owner_id into v_owner from public.guests g where g.id = r.guest_id;
    select i.config -> 'rsvpQuestions' into v_questions
      from public.invitations i where i.owner_id = v_owner order by i.created_at limit 1;
    if v_questions is not null and jsonb_typeof(v_questions) = 'array' then
      for q in select value from jsonb_array_elements(v_questions) loop
        v_id := q ->> 'id';
        -- De dieetwens loopt via `p_dietary`.
        if v_id is null or v_id = 'dietary' or jsonb_typeof(p_answers -> v_id) is distinct from 'string' then
          continue;
        end if;
        v_val := nullif(btrim(left(p_answers ->> v_id, 500)), '');
        if v_val is null then
          continue;
        end if;
        if q ->> 'type' = 'choice' and not (coalesce(q -> 'options', '[]'::jsonb) ? v_val) then
          continue;
        end if;
        if q ->> 'type' = 'yesno' and v_val not in ('Ja', 'Nee') then
          continue;
        end if;
        v_clean := v_clean || jsonb_build_object(v_id, jsonb_build_object('q', left(coalesce(q ->> 'label', ''), 120), 'a', v_val));
        exit when (select count(*) from jsonb_object_keys(v_clean)) >= 20;
      end loop;
    end if;
  end if;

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
    rsvp_dietary = v_diet,
    rsvp_answers = v_clean
  where g.id = r.guest_id
    and (r.via = 'personal' or g.rsvp_response is null);

  if not found then
    return jsonb_build_object('status', 'already', 'via', r.via);
  end if;
  return jsonb_build_object('status', 'ok', 'via', r.via);
end;
$$;
revoke all on function public.public_rsvp_submit(text, text, boolean, boolean, text, jsonb) from public;
grant execute on function public.public_rsvp_submit(text, text, boolean, boolean, text, jsonb) to anon, authenticated;
