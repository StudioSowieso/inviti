"use client";

import { useEffect, useState } from "react";
import type { VariantItem } from "./variant-switcher";

/**
 * Een uitnodiging van een andere groep overnemen.
 * - "first": de groep is nog nooit aangepast; kies wat je als beginpunt wilt (of begin zelf, met de huidige inhoud).
 * - "overwrite": vervang de hele uitnodiging van deze groep door die van een andere groep; eerst nog een bevestiging.
 */
export function CopyFromGroupDialog({
  mode,
  targetName,
  sources,
  busy,
  error,
  onPick,
  onSkip,
  onClose,
}: {
  mode: "first" | "overwrite";
  targetName: string;
  sources: VariantItem[];
  busy: boolean;
  error: string | null;
  onPick: (id: string) => void;
  /** Alleen bij "first": zelf beginnen met de huidige inhoud. */
  onSkip?: () => void;
  onClose: () => void;
}) {
  const [chosen, setChosen] = useState<VariantItem | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const confirming = mode === "overwrite" && chosen;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4 backdrop-blur-sm" onClick={() => !busy && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="kopieer-titel"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-paper p-6 shadow-[0_30px_80px_-30px_rgb(31_36_32/0.6)]"
      >
        {confirming ? (
          <>
            <h2 id="kopieer-titel" className="font-serif text-2xl font-medium">
              Uitnodiging overschrijven?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">
              De hele uitnodiging van <strong>{targetName}</strong> wordt vervangen door die van <strong>{chosen.name}</strong>: alle teksten, foto's, blokken, de volgorde en de RSVP-vragen. Wat je nu bij {targetName} hebt staan, gaat daarbij verloren.
            </p>
            <p className="mt-3 text-xs text-muted">
              Thema, kleuren en gegevens zijn voor alle groepen gelijk en blijven zoals ze zijn. De wijziging is pas definitief als je opslaat.
            </p>
            {error && (
              <p role="alert" className="mt-3 text-sm text-clay">
                {error}
              </p>
            )}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" disabled={busy} onClick={() => setChosen(null)} className="rounded-full border border-line bg-paper px-5 py-2.5 text-sm font-medium transition hover:bg-cream disabled:opacity-50">
                Terug
              </button>
              <button type="button" disabled={busy} onClick={() => onPick(chosen.id)} className="rounded-full bg-clay px-5 py-2.5 text-sm font-medium text-paper transition hover:opacity-90 disabled:opacity-50">
                {busy ? "Bezig…" : `Overschrijven met ${chosen.name}`}
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 id="kopieer-titel" className="font-serif text-2xl font-medium">
              {mode === "first" ? `Uitnodiging voor ${targetName}` : `Vervang de uitnodiging van ${targetName}`}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">
              {mode === "first"
                ? `Je hebt de uitnodiging voor ${targetName} nog niet aangepast. Welke uitnodiging wil je kopiëren als beginpunt? Blokken en RSVP-vragen worden overgenomen, dan staat er al iets en hoef je alleen nog te veranderen wat anders is.`
                : "Kies de groep waarvan je de volledige uitnodiging wilt overnemen. Je kunt daarna alles nog aanpassen."}
            </p>
            <ul className="mt-4 space-y-2">
              {sources.map((v) => (
                <li key={v.id}>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => (mode === "overwrite" ? setChosen(v) : onPick(v.id))}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-cream/60 px-4 py-3 text-left transition hover:border-forest/40 hover:bg-sage/50 disabled:opacity-60"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{v.name}</span>
                      <span className="block text-xs text-muted">
                        {v.guestCount} {v.guestCount === 1 ? "gast" : "gasten"}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-medium text-forest">{mode === "first" ? "Kopieer" : "Kies"}</span>
                  </button>
                </li>
              ))}
            </ul>
            {error && (
              <p role="alert" className="mt-3 text-sm text-clay">
                {error}
              </p>
            )}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              {mode === "first" && onSkip && (
                <button type="button" disabled={busy} onClick={onSkip} className="rounded-full border border-line bg-paper px-5 py-2.5 text-sm font-medium transition hover:bg-cream disabled:opacity-50">
                  Zelf beginnen
                </button>
              )}
              <button type="button" disabled={busy} onClick={onClose} className="rounded-full px-5 py-2.5 text-sm font-medium text-ink/70 transition hover:bg-cream disabled:opacity-50">
                {mode === "first" ? "Later kiezen" : "Annuleren"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
