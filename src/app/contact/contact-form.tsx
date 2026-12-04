"use client";

import { useActionState } from "react";
import { sendContact, type ContactState } from "./actions";

const INITIAL: ContactState = { status: "idle" };

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, INITIAL);

  if (state.status === "sent") {
    return (
      <div role="status" className="card p-6 sm:p-8">
        <h2 className="font-serif text-3xl font-medium">Bedankt voor je bericht</h2>
        <p className="mt-3 leading-relaxed text-ink/75">
          We hebben je bericht ontvangen en reageren meestal binnen een paar werkdagen op het e-mailadres dat je hebt ingevuld.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="card space-y-5 p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-medium">Naam</span>
          <input name="name" required maxLength={100} autoComplete="name" className="field" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium">E-mailadres</span>
          <input name="email" type="email" required maxLength={160} autoComplete="email" className="field" />
        </label>
      </div>
      <label className="block">
        <span className="mb-2 block text-sm font-medium">Onderwerp</span>
        <input name="subject" required maxLength={150} className="field" />
      </label>
      <label className="block">
        <span className="mb-2 block text-sm font-medium">Bericht</span>
        <textarea name="message" required rows={7} maxLength={5000} className="field resize-y" />
      </label>
      {/* Verborgen veld tegen formulierbots; mensen zien en vullen het niet in. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state.status === "error" && (
        <p role="alert" className="rounded-xl bg-blush px-4 py-3 text-sm text-[#7a3f2c]">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-primary sm:w-auto sm:px-10">
        {pending ? "Versturen…" : "Bericht versturen"}
      </button>
      <p className="text-xs leading-relaxed text-muted">
        We gebruiken je gegevens alleen om je vraag te beantwoorden. Lees meer in onze{" "}
        <a href="/privacy" className="underline underline-offset-4">
          privacyverklaring
        </a>
        .
      </p>
    </form>
  );
}
