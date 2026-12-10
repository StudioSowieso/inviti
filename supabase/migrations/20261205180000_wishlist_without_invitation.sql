-- De wensenlijst mag al gemaakt worden zonder trouwuitnodiging. Delen kan pas daarna: de gastpagina
-- (public_wishlist) geeft zonder uitnodiging niets terug, want daar komt het thema vandaan.
alter policy "own wishlist" on public.wishlists
  with check (owner_id = (select auth.uid()));
