-- Aankopen blijven bewaard als een account wordt verwijderd (fiscale bewaarplicht van 7 jaar, zie privacyverklaring).
-- Tot nu toe verdween de aankoopregel mee met het account (ON DELETE CASCADE).
--  * De koppeling met het account wordt leeggemaakt (ON DELETE SET NULL); bedrag, datum en de Stripe-kenmerken blijven.
--  * deleted_account_at legt vast wanneer het account is verwijderd.
--  * De primaire sleutel gaat van user_id naar stripe_session_id (user_id mag nu leeg zijn).
--    Een unieke sleutel op user_id blijft, zodat upsert ... on conflict (user_id) in de code blijft werken.
-- Veilig voor de code op main en preview: lezen gaat via user_id = auth.uid(), dat werkt ongewijzigd.

alter table public.purchases add column if not exists deleted_account_at timestamptz;

alter table public.purchases drop constraint if exists purchases_user_id_fkey;
alter table public.purchases drop constraint if exists purchases_pkey;

alter table public.purchases alter column user_id drop not null;
alter table public.purchases add constraint purchases_pkey primary key (stripe_session_id);
alter table public.purchases add constraint purchases_user_id_key unique (user_id);
alter table public.purchases
  add constraint purchases_user_id_fkey foreign key (user_id) references auth.users (id) on delete set null;

-- Markeer het moment van verwijderen op de bewaarde aankoopregel.
create or replace function public.mark_purchase_account_deleted()
returns trigger
language plpgsql
security definer
set search_path to ''
as $$
begin
  update public.purchases set deleted_account_at = now() where user_id = old.id;
  return old;
end;
$$;

revoke all on function public.mark_purchase_account_deleted() from public, anon, authenticated;

drop trigger if exists mark_purchase_account_deleted on auth.users;
create trigger mark_purchase_account_deleted
  before delete on auth.users
  for each row execute function public.mark_purchase_account_deleted();
