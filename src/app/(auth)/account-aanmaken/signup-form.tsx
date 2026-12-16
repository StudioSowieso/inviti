"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CodeEntry } from "@/components/auth/code-entry";
import { CAPTCHA_ERROR, useCaptcha } from "@/components/auth/use-captcha";
import { MailIcon, Sparkle, UserIcon } from "@/components/icons";

export function SignupForm() {
  const [name, setName] = useState("");
  const [partner, setPartner] = useState("");
  const [email, setEmail] = useState("");
  const [plan, setPlan] = useState<"buy" | "trial">("buy");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "confirm">("idle");

  const { captcha, getToken } = useCaptcha();

  async function requestAccount() {
    return createClient().auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
        captchaToken: await getToken(),
        data: { full_name: name.trim(), partner_name: partner.trim(), signup_plan: plan },
        // Wie meteen koopt gaat na het inloggen direct door naar de betaalpagina.
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${plan === "buy" ? "/afrekenen" : "/dashboard"}`,
      },
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    setStatus("saving");
    const { error } = await requestAccount();

    if (error) {
      setStatus("idle");
      if (/already registered|already exists/i.test(error.message)) {
        setError("Er bestaat al een account met dit e-mailadres. Log in.");
      } else if (/captcha/i.test(error.message)) {
        setError(CAPTCHA_ERROR);
      } else if (/rate limit/i.test(error.message)) {
        setError("Te veel pogingen achter elkaar. Probeer het later opnieuw.");
      } else {
        setError("Er ging iets mis bij het aanmaken van je account. Probeer het opnieuw.");
      }
      return;
    }

    setStatus("confirm");
  }

  const next = plan === "buy" ? "/afrekenen" : "/dashboard";

  if (status === "confirm") {
    return (
      <>
      <CodeEntry
        email={email.trim()}
        heading="Check je inbox"
        intro={
          <>
            We hebben een e-mail gestuurd naar <strong className="text-ink">{email.trim()}</strong>. Vul de code uit de e-mail hieronder in.{" "}
            {plan === "buy"
              ? "Daarna ga je direct door naar de veilige betaalpagina van Stripe."
              : "Daarna kom je direct in je dashboard terecht."}
          </>
        }
        next={next}
        onResend={async () => {
          const { error } = await requestAccount();
          if (!error) return null;
          return /rate limit|security purposes/i.test(error.message)
            ? "Je hebt net al een e-mail aangevraagd. Probeer het over een minuutje opnieuw."
            : "Er ging iets mis bij het versturen. Probeer het opnieuw.";
        }}
        onOtherEmail={() => setStatus("idle")}
      />
      {captcha}
      </>
    );
  }

  return (
    <div className="flex flex-col">
      <p className="eyebrow flex items-center gap-2 text-clay">
        Nieuw account <Sparkle width={9} height={9} />
      </p>
      <h1 className="mt-4 font-serif text-5xl leading-none font-medium">Account aanmaken</h1>
      <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
        Vul je gegevens in om een account aan te maken en je bruiloftsorganisatie veilig te
        beheren.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium">
            Naam
          </label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
            <input
              id="name"
              required
              autoComplete="name"
              placeholder="Je volledige naam"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field pl-12"
            />
          </div>
        </div>

        <div>
          <label htmlFor="partner" className="mb-2 block text-sm font-medium">
            Naam van degene met wie je gaat trouwen
          </label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
            <input
              id="partner"
              required
              autoComplete="off"
              placeholder="Naam van je partner"
              value={partner}
              onChange={(e) => setPartner(e.target.value)}
              className="field pl-12"
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium">
            E-mailadres
          </label>
          <div className="relative">
            <MailIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="naam@voorbeeld.nl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field pl-12"
            />
          </div>
        </div>

        <fieldset className="space-y-3 pt-2">
          <legend className="mb-2 block text-sm font-medium">Hoe wil je beginnen?</legend>
          {(
            [
              {
                value: "buy",
                title: "Meteen aan de slag · €99",
                text: "Eenmalig. Volledige versie, inclusief het versturen van jullie uitnodigingen. Jullie rekenen daarna af via Stripe.",
              },
              {
                value: "trial",
                title: "Eerst proberen in de testomgeving",
                text: "Gratis, zonder betaalgegevens. Ontwerp jullie uitnodiging en bouw jullie gastenlijst op. Versturen kan later met de volledige versie.",
              },
            ] as const
          ).map((o) => (
            <label
              key={o.value}
              className={`flex cursor-pointer gap-3 rounded-2xl border bg-paper p-4 transition ${
                plan === o.value ? "border-forest ring-2 ring-forest" : "border-line hover:border-clay/50"
              }`}
            >
              <input
                type="radio"
                name="plan"
                value={o.value}
                checked={plan === o.value}
                onChange={() => setPlan(o.value)}
                className="mt-1 accent-[var(--color-forest,#2f4a3a)]"
              />
              <span>
                <span className="block text-sm font-medium">{o.title}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-muted">{o.text}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <p className="text-sm leading-relaxed text-muted">
          Je hebt geen wachtwoord nodig. We sturen je een code waarmee je direct inlogt, nu en bij elke volgende keer.
        </p>

        {error && (
          <p role="alert" className="rounded-xl bg-blush px-4 py-3 text-sm text-[#7a3f2c]">
            {error}
          </p>
        )}

        {captcha}

        <div className="pt-2">
          <button type="submit" className="btn-primary" disabled={status === "saving"}>
            {status === "saving"
              ? "Account wordt aangemaakt…"
              : plan === "buy"
                ? "Account aanmaken en afrekenen"
                : "Account aanmaken"}
          </button>
        </div>
      </form>

      <p className="mt-10 text-center text-sm text-muted">
        Al een account?{" "}
        <Link href="/inloggen" className="font-semibold text-ink hover:text-forest">
          Inloggen
        </Link>
      </p>
    </div>
  );
}
