"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Sparkle } from "@/components/icons";
import { logClientError } from "@/lib/log-error-client";
import { createClient } from "@/lib/supabase/client";

const COOLDOWN = 60;

/**
 * Scherm na het aanvragen van een inlogcode: de gast vult de code uit de e-mail in.
 * De mail bevat bewust geen link: de linkscanner van zakelijke mail opent die vooraf en verbruikt de token,
 * en code en link delen dezelfde token. Zonder link blijft de code geldig.
 */
export function CodeEntry({
  email,
  heading,
  intro,
  next,
  onResend,
  onOtherEmail,
}: {
  email: string;
  heading: string;
  intro: React.ReactNode;
  /** Waar we na het inloggen naartoe gaan. */
  next: string;
  /** Vraagt een nieuwe mail aan. Geeft een foutmelding terug, of null als het lukte. */
  onResend: () => Promise<string | null>;
  onOtherEmail: () => void;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const [wait, setWait] = useState(COOLDOWN);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    const token = code.replace(/\s/g, "");
    if (!/^\d{6,10}$/.test(token)) return setError("Vul de code uit de e-mail in. Die bestaat alleen uit cijfers.");
    setBusy(true);
    setError(null);
    const supabase = createClient();
    // Voor een bestaand account is het type "email"; een nieuw account dat nog bevestigd moet worden gebruikt "signup".
    let { error: err } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    if (err) ({ error: err } = await supabase.auth.verifyOtp({ email, token, type: "signup" }));
    if (err) {
      logClientError("login", "Code-login mislukt", { status: err.status, code: err.code });
      setBusy(false);
      setError("Deze code klopt niet of is verlopen. Controleer de code of vraag een nieuwe aan.");
      return;
    }
    router.replace(next);
    router.refresh();
  }

  async function resend() {
    setError(null);
    setResent(false);
    setWait(COOLDOWN);
    const err = await onResend();
    if (err) setError(err);
    else setResent(true);
  }

  return (
    <div>
      <p className="eyebrow flex items-center gap-2 text-clay">
        Nog één stap <Sparkle width={9} height={9} />
      </p>
      <h1 className="mt-4 font-serif text-5xl leading-none font-medium">{heading}</h1>
      <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">{intro}</p>

      <form onSubmit={verify} className="mt-8 space-y-4">
        <div>
          <label htmlFor="code" className="mb-2 block text-sm font-medium">
            Code uit de e-mail
          </label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]*"
            maxLength={11}
            placeholder="123456"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="field text-center font-mono text-2xl tracking-[0.4em]"
          />
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-blush px-4 py-3 text-sm text-[#7a3f2c]">
            {error}
          </p>
        )}
        {resent && (
          <p role="status" className="rounded-xl bg-sage px-4 py-3 text-sm text-forest">
            Er is een nieuwe e-mail onderweg.
          </p>
        )}
        <button type="submit" className="btn-primary" disabled={busy || code.replace(/\s/g, "").length < 6}>
          {busy ? "Bezig met controleren…" : "Inloggen"}
        </button>
      </form>

      <div className="mt-8 flex flex-col gap-3 text-sm">
        <button
          type="button"
          disabled={wait > 0}
          onClick={resend}
          className="self-start font-medium text-forest underline-offset-4 enabled:hover:underline disabled:text-muted"
        >
          {wait > 0 ? `Nieuwe e-mail aanvragen (over ${wait} s)` : "Nieuwe e-mail aanvragen"}
        </button>
        <button type="button" onClick={onOtherEmail} className="self-start font-medium text-forest underline-offset-4 hover:underline">
          Ander e-mailadres gebruiken
        </button>
        <p className="text-muted">Geen mail gezien? Kijk ook in je map met ongewenste e-mail.</p>
      </div>
    </div>
  );
}
