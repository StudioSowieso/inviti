"use server";

import { CONTACT_EMAIL } from "@/lib/company";
import { logError } from "@/lib/log-error";
import { createClient } from "@/lib/supabase/server";

export type ContactState = { status: "idle" | "sent" | "error"; message?: string };

const clean = (v: FormDataEntryValue | null, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
/** Geen regeleinden in velden die in een e-mailkop komen. */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ");

/**
 * Verwerkt het contactformulier: bewaart het bericht en mailt het naar contact@proostmee.nl.
 * Het mailen gaat via Resend (RESEND_API_KEY in Vercel). Ontbreekt de sleutel of mislukt het mailen, dan blijft
 * het bericht bewaard in de database en staat er een melding in het foutenoverzicht van de admin.
 */
export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Verborgen veld: een mens laat het leeg, een formulierbot vult het in. We doen alsof het gelukt is.
  if (clean(formData.get("website"), 200)) return { status: "sent" };

  const name = oneLine(clean(formData.get("name"), 100));
  const email = oneLine(clean(formData.get("email"), 160));
  const subject = oneLine(clean(formData.get("subject"), 150));
  const message = clean(formData.get("message"), 5000);

  if (!name || !subject || !message) return { status: "error", message: "Vul je naam, een onderwerp en je bericht in." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", message: "Dit e-mailadres klopt niet. Controleer het en probeer het opnieuw." };

  const supabase = await createClient();
  const { data: id, error } = await supabase.rpc("submit_contact_message", {
    p_name: name,
    p_email: email,
    p_subject: subject,
    p_message: message,
  });
  if (error) {
    await logError("contact", error.message, { detail: { code: error.code } });
    return { status: "error", message: `Het bericht kon niet worden verstuurd. Probeer het zo nog eens, of mail naar ${CONTACT_EMAIL}.` };
  }
  if (!id) {
    return { status: "error", message: `Je hebt net al een paar berichten gestuurd. Probeer het later opnieuw, of mail naar ${CONTACT_EMAIL}.` };
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    await logError("contact", "RESEND_API_KEY ontbreekt: contactbericht bewaard maar niet gemaild", {
      severity: "warning",
      detail: { id },
    });
    return { status: "sent" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `contact-${id}` },
      body: JSON.stringify({
        from: `Proost Mee contactformulier <contactformulier@proostmee.nl>`,
        to: [CONTACT_EMAIL],
        reply_to: email,
        subject: `Contactformulier: ${subject}`,
        text: `Naam: ${name}\nE-mailadres: ${email}\n\n${message}\n`,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) await supabase.rpc("mark_contact_mailed", { p_id: id });
    else await logError("contact", `Mailen mislukt (${res.status})`, { severity: "warning", detail: { id, status: res.status } });
  } catch (e) {
    await logError("contact", e instanceof Error ? e.message : "Mailen mislukt", { severity: "warning", detail: { id } });
  }
  // Het bericht is bewaard, dus voor de bezoeker is het gelukt.
  return { status: "sent" };
}
