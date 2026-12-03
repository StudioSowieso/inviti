"use server";

import { revalidatePath } from "next/cache";
import { logError } from "@/lib/log-error";
import { createClient } from "@/lib/supabase/server";
import type { ClaimResult, UndoResult } from "@/lib/wishlist";

const TOKEN = /^[a-z0-9]{16,64}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FAILED = "Dat is niet gelukt. Probeer het zo nog eens.";

/** Een gast vinkt een cadeau af. Het e-mailadres gaat alleen naar de database en wordt nooit gelogd. */
export async function claimWish(token: string, itemId: string, email: string): Promise<ClaimResult> {
  if (!TOKEN.test(String(token)) || !UUID.test(String(itemId))) return { ok: false, error: FAILED };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("claim_wish", { p_token: token, p_item: itemId, p_email: String(email).slice(0, 300) });
  const row = Array.isArray(data) ? data[0] : null;
  if (error || !row) {
    if (error) await logError("claimWish", "claim_wish mislukt", { detail: { code: error.code } });
    return { ok: false, error: FAILED };
  }
  if (row.status === "invalid_email") return { ok: false, error: "Vul een geldig e-mailadres in." };
  revalidatePath(`/w/${token}`);
  if (row.status === "taken") return { ok: false, error: "Iemand anders was je net voor: dit cadeau is al afgevinkt." };
  if (row.status !== "ok") return { ok: false, error: "Dit cadeau staat niet meer op de lijst." };
  return { ok: true, claimId: row.claim_id as string, code: row.release_code as string };
}

/** Een gast draait het eigen vinkje terug, met de code die alleen zijn browser heeft. */
export async function undoWish(token: string, itemId: string, code: string): Promise<UndoResult> {
  if (!TOKEN.test(String(token)) || !UUID.test(String(itemId)) || !UUID.test(String(code))) return { ok: false, error: FAILED };
  const supabase = await createClient();
  const { error } = await supabase.rpc("undo_wish_claim", { p_item: itemId, p_code: code });
  if (error) {
    await logError("undoWish", "undo_wish_claim mislukt", { detail: { code: error.code } });
    return { ok: false, error: FAILED };
  }
  revalidatePath(`/w/${token}`);
  return { ok: true };
}
