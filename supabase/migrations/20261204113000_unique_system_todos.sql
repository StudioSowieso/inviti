-- Elk account heeft hooguit één van elk automatisch to-do-item. Door gelijktijdige controles kon
-- "Uitnodiging maken" dubbel worden aangemaakt, waarna er bij elk bezoek nog een bij kwam.

-- Eerst opruimen: per account en soort blijft er één over (bij voorkeur een afgevinkte, anders de oudste).
-- Zelf toegevoegde to-do's (zonder system_key) blijven altijd staan.
delete from public.todos t
using (
  select id, row_number() over (partition by owner_id, system_key order by done desc, created_at, id) as nr
  from public.todos
  where system_key is not null
) d
where t.id = d.id and d.nr > 1;

create unique index if not exists todos_owner_system_key_idx
  on public.todos (owner_id, system_key)
  where system_key is not null;
