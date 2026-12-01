-- Contactformulier op /contact. Elk bericht wordt bewaard, ook als het mailtje naar contact@proostmee.nl niet lukt.
-- Bezoekers kunnen alleen een bericht indienen (via de functie), niets lezen. Alleen admins lezen de tabel.

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  -- Is de e-mail naar contact@proostmee.nl verstuurd?
  mailed_at timestamptz
);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);
create index if not exists contact_messages_email_idx on public.contact_messages (lower(email), created_at desc);
alter table public.contact_messages enable row level security;

create policy "admin leest contactberichten" on public.contact_messages
  for select to authenticated using ((select public.is_admin()));
create policy "admin ruimt contactberichten op" on public.contact_messages
  for delete to authenticated using ((select public.is_admin()));

-- Bewaart een bericht. Geeft het id terug, of null als er te veel berichten zijn
-- (maximaal 3 per e-mailadres per uur en 100 per uur in totaal).
create or replace function public.submit_contact_message(
  p_name text,
  p_email text,
  p_subject text,
  p_message text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if length(btrim(coalesce(p_name, ''))) = 0
     or length(btrim(coalesce(p_subject, ''))) = 0
     or length(btrim(coalesce(p_message, ''))) = 0
     or p_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then
    return null;
  end if;
  if (select count(*) from public.contact_messages
        where lower(email) = lower(btrim(p_email)) and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.contact_messages where created_at > now() - interval '1 hour') >= 100 then
    return null;
  end if;
  insert into public.contact_messages (name, email, subject, message)
  values (left(btrim(p_name), 100), left(btrim(p_email), 160), left(btrim(p_subject), 150), left(btrim(p_message), 5000))
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.submit_contact_message(text, text, text, text) from public;
grant execute on function public.submit_contact_message(text, text, text, text) to anon, authenticated;

-- Noteert dat de e-mail is verstuurd. Alleen met het id van een net bewaard bericht (een onraadbare uuid).
create or replace function public.mark_contact_mailed(p_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.contact_messages set mailed_at = now() where id = p_id and mailed_at is null and created_at > now() - interval '10 minutes';
$$;
revoke all on function public.mark_contact_mailed(uuid) from public;
grant execute on function public.mark_contact_mailed(uuid) to anon, authenticated;
