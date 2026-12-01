"use server";

import { logError } from "@/lib/log-error";
import type { RsvpAnswer, RsvpLookup, RsvpSubmit } from "@/lib/rsvp";
import { createClient } from "@/lib/supabase/server";

// Gasten zijn niet ingelogd. De database controleert het token en bepaalt wat een gast mag zien en wijzigen
// (zie supabase/migrations/20261129170000_guest_rsvp_online.sql).

const TOKEN = /^[a-z0-9]{16,64}$/;
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Antwoorden op eigen vragen: alleen tekst per vraag-id. De database controleert ze nog tegen de vragen van het bruidspaar. */
function cleanAnswers(v: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (typeof v !== "object" || v === null) return out;
  for (const [id, a] of Object.entries(v as Record<string, unknown>).slice(0, 20)) {
    if (!/^[a-z0-9_]{2,24}$/.test(id)) continue;
    const text = clean(a, 500);
    if (text) out[id] = text;
  }
  return out;
}

export async function lookupRsvp(token: string, name?: string): Promise<RsvpLookup> {
  if (typeof token !== "string" || !TOKEN.test(token)) return { status: "invalid" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("public_rsvp_lookup", { p_token: token, p_name: clean(name, 170) || null });
  if (error || !data) {
    await logError("rsvpLookup", error?.message ?? "Geen antwoord", { detail: { code: error?.code } });
    return { status: "error" };
  }
  return data as RsvpLookup;
}

export async function submitRsvp(token: string, answer: RsvpAnswer): Promise<RsvpSubmit> {
  if (typeof token !== "string" || !TOKEN.test(token) || typeof answer?.attending !== "boolean") return { status: "invalid" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("public_rsvp_submit", {
    p_token: token,
    p_name: clean(answer.name, 170) || null,
    p_attending: answer.attending,
    p_plus_one: answer.plusOne === true,
    p_dietary: clean(answer.dietary, 300) || null,
    p_answers: cleanAnswers(answer.answers),
  });
  if (error || !data) {
    await logError("rsvpSubmit", error?.message ?? "Geen antwoord", { detail: { code: error?.code } });
    return { status: "error" };
  }
  return data as RsvpSubmit;
}
