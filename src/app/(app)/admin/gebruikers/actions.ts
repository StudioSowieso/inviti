"use server";

import { createClient as createAdminClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getIsAdmin } from "@/lib/admin";
import { PHOTO_BUCKET } from "@/lib/invitation/defaults";
import { SUPABASE_URL } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Verwijdert een account definitief, met alle uitnodigingen, gasten, to-do's, wensenlijst en foto's.
 * - Alleen voor beheerders; een beheerdersaccount (ook je eigen) kan hier niet worden verwijderd.
 * - Ter bevestiging moet het e-mailadres van het account worden ingetypt.
 * - Een aankoop blijft bewaard zonder koppeling aan het account (fiscale bewaarplicht); de database regelt dat.
 */
export async function deleteAccount(formData: FormData) {
  if (!(await getIsAdmin())) return;
  const id = String(formData.get("user_id") ?? "");
  const typed = String(formData.get("confirm") ?? "").trim().toLowerCase();
  if (!UUID.test(id)) return;
  function back(reason: string): never {
    redirect(`/admin/gebruikers/${id}?verwijderen=${reason}`);
  }

  const supabase = await createClient();
  const {
    data: { user: me },
  } = await supabase.auth.getUser();
  if (me?.id === id) back("zelf");

  const { data } = await supabase.rpc("admin_user_detail", { p_user: id });
  const target = data as { user: { email: string; is_admin: boolean } } | null;
  if (!target) redirect("/admin/gebruikers?verwijderd=onbekend");
  if (target.user.is_admin) back("admin");
  if (!typed || typed !== target.user.email.toLowerCase()) back("bevestiging");

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) back("sleutel");
  const admin = createAdminClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });

  // Eerst de foto's (uitnodiging en wensenlijst staan allebei onder <user id>/ in dezelfde opslag).
  for (let round = 0; round < 50; round++) {
    const { data: files, error } = await admin.storage.from(PHOTO_BUCKET).list(id, { limit: 1000 });
    if (error) back("fotos");
    if (!files || files.length === 0) break;
    const { error: removeError } = await admin.storage.from(PHOTO_BUCKET).remove(files.map((f) => `${id}/${f.name}`));
    if (removeError) back("fotos");
  }

  // Dan het account; de database verwijdert de bijbehorende gegevens mee.
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) back("fout");

  revalidatePath("/admin/gebruikers");
  redirect("/admin/gebruikers?verwijderd=ok");
}

/** Geef een bestaand account gratis toegang tot de volledige versie (de database controleert nogmaals of je admin bent). */
export async function grantFreeAccess(formData: FormData) {
  if (!(await getIsAdmin())) return;
  const email = String(formData.get("email") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim().slice(0, 200);
  if (!email) redirect("/admin/gebruikers?gratis=leeg");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_grant_free_access", { p_email: email, p_note: note || null });
  revalidatePath("/admin/gebruikers");
  redirect(`/admin/gebruikers?gratis=${error ? "fout" : data ? "ok" : "onbekend"}`);
}

export async function revokeFreeAccess(formData: FormData) {
  if (!(await getIsAdmin())) return;
  const id = String(formData.get("user_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const supabase = await createClient();
  await supabase.rpc("admin_revoke_free_access", { p_user: id });
  revalidatePath("/admin/gebruikers");
  redirect("/admin/gebruikers?gratis=ingetrokken");
}
