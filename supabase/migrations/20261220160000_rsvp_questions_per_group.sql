-- RSVP-vragen per groep: elke groep heeft zijn eigen uitnodiging en dus zijn eigen vragen. Bij het opslaan van de
-- reactie controleren we de antwoorden nu tegen de vragen van de uitnodiging van de groep van de gast, niet meer
-- tegen die van de eerste uitnodiging. Terugwaarts compatibel: zonder groep geldt nog steeds de eerste uitnodiging.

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
  v_group uuid;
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
    select g.owner_id, g.group_id into v_owner, v_group from public.guests g where g.id = r.guest_id;
    -- De vragen van de uitnodiging van de groep van de gast; heeft de gast geen groep (of de groep geen eigen
    -- uitnodiging), dan de eerste uitnodiging, zoals voorheen.
    select i.config -> 'rsvpQuestions' into v_questions
      from public.invitations i
      where i.owner_id = v_owner
      order by (v_group is not null and i.group_id = v_group) desc, i.created_at
      limit 1;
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
