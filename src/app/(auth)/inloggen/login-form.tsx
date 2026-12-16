"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { logClientError } from "@/lib/log-error-client";
import { tryTestLogin } from "./actions";
import { CodeEntry } from "@/components/auth/code-entry";
import { CAPTCHA_ERROR, useCaptcha } from "@/components/auth/use-captcha";
import { MailIcon, Sparkle } from "@/components/icons";

// Voor dit adres verschijnt een wachtwoordveld in plaats van een inloglink per e-mail.
// Dit is alleen een weergavekeuze: de echte controle doet Supabase met het wachtwoord van het account.
const PASSWORD_LOGIN_EMAIL = "dvd17h@gmail.com";

export function LoginForm({ linkError }: { linkError: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(
    linkError ? "Deze inloglink is verlopen of al gebruikt. Vraag een nieuwe aan." : null,
  );

  const showPassword = email.trim().toLowerCase() === PASSWORD_LOGIN_EMAIL;

  const { captcha, getToken } = useCaptcha();

  async function resendLink(): Promise<string | null> {
    const { error } = await createClient().auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: false,
        captchaToken: await getToken(),
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
    if (!error) return null;
    return /rate limit|security purposes/i.test(error.message)
      ? "Je hebt net al een e-mail aangevraagd. Probeer het over een minuutje opnieuw."
      : "Er ging iets mis bij het versturen. Probeer het opnieuw.";
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus("sending");

    // Wachtwoord-login: geen e-mail nodig, dus ook geen e-maillimiet.
    if (showPassword) {
      const { error } = await createClient().auth.signInWithPassword({
        email: email.trim(),
        password,
        options: { captchaToken: await getToken() },
      });
      if (error) {
        logClientError("login", "Wachtwoord-login mislukt", { status: error.status, code: error.code });
        setStatus("idle");
        setError(/captcha/i.test(error.message) ? CAPTCHA_ERROR : "E-mailadres of wachtwoord klopt niet.");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
      return;
    }

    // Testomgeving: het testadres logt direct in (alleen als dat server-side is ingesteld).
    const test = await tryTestLogin(email);
    if (test.ok) {
      router.replace("/dashboard");
      router.refresh();
      return;
    }

    const supabase = createClient();

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: false,
        captchaToken: await getToken(),
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });

    if (error) {
      setStatus("idle");
      if (/signups not allowed|not found/i.test(error.message)) {
        setError("We kennen dit e-mailadres nog niet. Maak eerst een account aan.");
      } else if (/captcha/i.test(error.message)) {
        setError(CAPTCHA_ERROR);
      } else if (/rate limit|security purposes/i.test(error.message)) {
        setError("Je hebt net al een link aangevraagd. Probeer het over een minuutje opnieuw.");
      } else {
        setError("Er ging iets mis bij het versturen. Probeer het opnieuw.");
      }
      return;
    }
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <>
      <CodeEntry
        email={email.trim()}
        heading="Check je inbox"
        intro={
          <>
            We hebben een e-mail gestuurd naar <strong className="text-ink">{email.trim()}</strong>. Vul de code uit de e-mail hieronder in om in te loggen.
          </>
        }
        next="/dashboard"
        onResend={resendLink}
        onOtherEmail={() => setStatus("idle")}
      />
      {captcha}
      </>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-20rem)] flex-col lg:min-h-0">
      <p className="eyebrow flex items-center gap-2 text-clay">
        Inloggen <Sparkle width={9} height={9} />
      </p>
      <h1 className="mt-4 font-serif text-5xl leading-none font-medium">Welkom terug</h1>
      <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
        Log in om je gastenlijst, RSVP&apos;s en bruiloftsagenda veilig te beheren.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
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

        {showPassword ? (
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium">
              Wachtwoord
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
            />
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-muted">
            We sturen een veilige inlogcode naar je e-mailadres. Je hebt geen wachtwoord nodig.
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-xl bg-blush px-4 py-3 text-sm text-[#7a3f2c]">
            {error}
          </p>
        )}

        {captcha}

        <button type="submit" className="btn-primary" disabled={status === "sending"}>
          {status === "sending"
            ? showPassword
              ? "Bezig met inloggen…"
              : "Bezig met versturen…"
            : showPassword
              ? "Inloggen"
              : "Stuur mij een inlogcode"}
        </button>
      </form>

      <p className="mt-auto pt-12 text-center text-sm text-muted lg:mt-12">
        Nog geen account?{" "}
        <Link href="/account-aanmaken" className="font-semibold text-ink hover:text-forest">
          Maak een account aan
        </Link>
      </p>
    </div>
  );
}
