-- Save the Date en After Wedding. Alleen de eigen blokken worden hier bewaard: thema, kleuren, namen,
-- datum, tijd en plaats komen altijd uit de trouwuitnodiging (tabel `invitations`).
--
-- Bewust een aparte tabel: `invitations` bevat één rij per gastengroep, en de gastenpagina, het dashboard en
-- de groepen gaan ervan uit dat elke rij daar een trouwuitnodiging is. Deze migratie voegt alleen iets toe.
create table public.extra_invitations (
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('save_the_date', 'after_wedding')),
  config jsonb not null default '{}'::jsonb check (pg_column_size(config) < 100000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, kind)
);

alter table public.extra_invitations enable row level security;

revoke all on public.extra_invitations from anon;

-- Alleen je eigen pagina's. Aanmaken of wijzigen kan pas als de trouwuitnodiging bestaat.
create policy "own extra invitations" on public.extra_invitations
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.invitations i where i.owner_id = (select auth.uid()))
  );

create trigger extra_invitations_set_updated_at
  before update on public.extra_invitations
  for each row execute function public.invitations_set_updated_at();
