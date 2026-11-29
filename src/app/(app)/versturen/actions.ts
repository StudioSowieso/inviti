"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { getHasPaid, WAIVER_VERSION } from "@/lib/billing";
import { SUPABASE_URL } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { isExtraKind } from "@/lib/invitation/extras";
import { SEND_COPY, type SendKind } from "@/lib/invitation/send";
import type { ExtraKind } from "@/lib/invitation/types";
import { logError } from "@/lib/log-error";

/** In welke kolom van `guests` het vinkje "verstuurd" staat. */
const SENT_COLUMN: Record<ExtraKind, "std_sent" | "after_sent"> = { save_the_date: "std_sent", after_wedding: "after_sent" };
const isSendKind = (v: unknown): v is SendKind => v === "invitation" || isExtraKind(v);

/** Slaat het bericht op dat bij een WhatsApp of mail wordt meegestuurd. Leeg = terug naar de voorbeeldtekst. */
export async function saveInviteMessage(raw: string, kind: SendKind = "invitation"): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/inloggen");
  if (!(await getHasPaid())) return { ok: false, error: "Alleen beschikbaar in de volledige versie." };

  const text = typeof raw === "string" ? raw.replace(/\r\n/g, "\n").trim().slice(0, 2000) : "";
  if (!isSendKind(kind)) return { ok: false, error: "Deze pagina bestaat niet." };
  // Het bericht van de trouwuitnodiging staat op het profiel, dat van de andere twee bij de pagina zelf.
  const { data: saved, error } = isExtraKind(kind)
    ? await supabase.from("extra_invitations").update({ invite_message: text || null }).eq("owner_id", user.id).eq("kind", kind).select("kind")
    : await supabase.from("profiles").update({ invite_message: text || null }).eq("id", user.id).select("id");
  if (error) {
    await logError("saveInviteMessage", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
    return { ok: false, error: "Het bericht kon niet worden opgeslagen." };
  }
  if (!saved?.length) return { ok: false, error: "Het bericht kon niet worden opgeslagen." };
  revalidatePath("/versturen", "layout");
  return { ok: true };
}

/** Vinkt een gast handmatig af als "uitnodiging verstuurd". Als iedereen is afgevinkt, vinkt ook het to-do item af. */
export async function setInviteSent(id: string, sent: boolean, kind: SendKind = "invitation"): Promise<{ ok: boolean }> {
  if (!isSendKind(kind) || !(await getHasPaid())) return { ok: false };
  const supabase = await createClient();
  if (isExtraKind(kind)) {
    // Save the Date en After Wedding hebben een eigen vinkje en geen to-do.
    const { error } = await supabase.from("guests").update({ [SENT_COLUMN[kind]]: !!sent }).eq("id", id);
    if (error) {
      await logError("setInviteSent", error.message, { detail: { code: error.code, kind } });
      return { ok: false };
    }
    revalidatePath("/versturen", "layout");
    return { ok: true };
  }
  const { error } = await supabase.from("guests").update({ invite_sent: !!sent }).eq("id", id);
  if (error) {
    await logError("setInviteSent", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
    return { ok: false };
  }

  const [{ count: total }, { count: done }] = await Promise.all([
    supabase.from("guests").select("id", { count: "exact", head: true }),
    supabase.from("guests").select("id", { count: "exact", head: true }).eq("invite_sent", true),
  ]);
  const all = (total ?? 0) > 0 && total === done;
  await supabase.from("todos").update({ done: all }).eq("system_key", "invitations_sent");

  revalidatePath("/versturen");
  revalidatePath("/dashboard");
  revalidatePath("/todo");
  return { ok: true };
}

/**
 * Legt vast dat de klant bij het eerste versturen uitdrukkelijk heeft bevestigd dat de dienst is uitgevoerd en dat
 * het herroepingsrecht daarmee vervalt. Schrijven kan alleen met de service role: klanten mogen hun aankoop niet wijzigen.
 */
export async function acceptWithdrawalWaiver(kind: SendKind = "invitation"): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/inloggen");
  if (!(await getHasPaid())) return { ok: false };

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    await logError("acceptWithdrawalWaiver", "service role ontbreekt");
    return { ok: false };
  }
  const admin = createAdminClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await admin
    .from("purchases")
    .update({ withdrawal_waived_at: new Date().toISOString(), withdrawal_waiver_version: isExtraKind(kind) ? `${WAIVER_VERSION}+${kind}` : WAIVER_VERSION })
    .eq("user_id", user.id)
    .is("withdrawal_waived_at", null);
  if (error) {
    await logError("acceptWithdrawalWaiver", error.message, { detail: { code: error.code } });
    return { ok: false };
  }
  revalidatePath(SEND_COPY[isSendKind(kind) ? kind : "invitation"].path);
  return { ok: true };
}
