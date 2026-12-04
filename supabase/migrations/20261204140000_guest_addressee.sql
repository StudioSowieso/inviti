-- De introducé van een genodigde, voor de adressering op de envelop ("Voor Emma & Finn").
-- Alleen via de persoonlijke link van de trouwuitnodiging; een groepslink geeft niets terug.
-- Deze migratie voegt alleen iets toe; `public_invitation` blijft ongewijzigd.
create or replace function public.public_invitation_plus_one(p_token text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select g.plus_one_name from public.guests g
  where g.invite_token = p_token and public.owner_has_access(g.owner_id)
  limit 1;
$$;

revoke all on function public.public_invitation_plus_one(text) from public;
grant execute on function public.public_invitation_plus_one(text) to anon, authenticated;
