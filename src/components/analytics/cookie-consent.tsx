"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { GoogleTagManager } from "@/components/analytics/google-tag-manager";
import {
  type ConsentChoice,
  deleteAnalyticsCookies,
  disableAnalytics,
  OPEN_SETTINGS_EVENT,
  readConsent,
  writeConsent,
} from "@/lib/consent";

/**
 * Alleen op deze openbare pagina's vragen we toestemming en kan Google Tag Manager laden. Bewust niet op gastlinks
 * (/u/[token]: de link zelf geeft toegang tot de uitnodiging), in de klantomgeving, bij afrekenen en in admin.
 * Nieuwe landingspagina's en gidsen hier toevoegen. Elke pagina in deze lijst moet een knop "Cookie-instellingen"
 * hebben, zodat intrekken altijd kan.
 */
const MEASURED_PATHS = ["/", "/digitale-trouwkaart", "/rsvp-bruiloft", "/save-the-date", "/wensenlijst-bruiloft", "/zo-werkt-het", "/themas", "/prijzen", "/voorwaarden", "/privacy", "/inloggen", "/account-aanmaken"];

/**
 * De bedankpagina na een betaling laadt Google Tag Manager zelf, alleen met toestemming, om de aankoop te melden
 * (zie purchase-tracking.tsx). Daar tonen we geen banner en herladen we niet.
 */
const SELF_MANAGED_PATHS = ["/bedankt"];

const gtmIsLoaded = () => "google_tag_manager" in window || document.getElementById("gtm-js") !== null;

/** Stopt de metingen: toestemming intrekken, cookies wissen en herladen zodat Google Tag Manager echt weg is. */
function stopAnalytics() {
  disableAnalytics();
  (window as { gtag?: (...args: unknown[]) => void }).gtag?.("consent", "update", { analytics_storage: "denied" });
  deleteAnalyticsCookies();
  window.location.reload();
}

export function CookieConsent() {
  const pathname = usePathname();
  const measured = MEASURED_PATHS.includes(pathname);
  const selfManaged = SELF_MANAGED_PATHS.includes(pathname);
  // undefined = nog niet uitgelezen (op de server en bij de eerste weergave), null = nog geen keuze gemaakt.
  const [choice, setChoice] = useState<ConsentChoice | null | undefined>(undefined);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const banner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = readConsent();
    setChoice(stored);
    // Geen (geldige) toestemming meer? Dan mogen eerder geplaatste statistiekcookies ook niet blijven staan.
    if (stored !== "granted") deleteAnalyticsCookies();
  }, []);

  useEffect(() => {
    const open = () => {
      setSettingsOpen(true);
      requestAnimationFrame(() => banner.current?.focus());
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
  }, []);

  // Keuze in een ander tabblad aangepast (of verlopen)? Neem die over zodra dit tabblad weer in beeld is.
  useEffect(() => {
    const sync = () => {
      if (document.visibilityState !== "visible") return;
      const stored = readConsent();
      if (stored !== "granted" && gtmIsLoaded()) stopAnalytics();
      else setChoice(stored);
    };
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("focus", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  // Een geladen script blijft actief als je binnen de site doorklikt. Gaat iemand van een openbare pagina naar een
  // niet-gemeten pagina, dan laden we die opnieuw, zonder Google Tag Manager.
  useEffect(() => {
    if (!measured && !selfManaged && gtmIsLoaded()) window.location.reload();
  }, [measured, selfManaged]);

  const choose = useCallback((next: ConsentChoice) => {
    writeConsent(next);
    setSettingsOpen(false);
    if (next === "denied") {
      if (gtmIsLoaded()) return stopAnalytics();
      deleteAnalyticsCookies();
    }
    setChoice(next);
  }, []);

  if (!measured || choice === undefined) return null;

  const visible = choice === null || settingsOpen;

  return (
    <>
      {choice === "granted" && <GoogleTagManager />}
      {visible && (
        // Geen cookiemuur: de pagina blijft gewoon te gebruiken zonder te kiezen. Alleen de kaart is zichtbaar en
        // klikbaar; de laag eromheen is doorzichtig (.brand-wine zet zelf een achtergrond, vandaar bg-transparent!).
        <div
          ref={banner}
          role="region"
          aria-label="Cookiekeuze"
          tabIndex={-1}
          data-nosnippet
          className="brand-wine pointer-events-none fixed inset-x-0 bottom-0 z-[60] bg-transparent! p-3 text-ink outline-none sm:p-5"
        >
          <div className="pointer-events-auto mx-auto flex max-h-[min(85dvh,36rem)] max-w-3xl flex-col rounded-3xl border border-line bg-paper p-4 shadow-[0_4px_16px_rgb(0_0_0/0.1)] sm:p-6">
            {/* Alleen de tekst scrolt op een klein scherm; de knoppen blijven altijd in beeld. */}
            <div data-lenis-prevent className="min-h-0 overflow-y-auto">
              <div className="flex items-start justify-between gap-4">
                <p className="font-serif text-xl leading-tight sm:text-2xl">Cookies voor statistieken?</p>
                {settingsOpen && choice !== null && (
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="shrink-0 text-sm underline underline-offset-4"
                  >
                    Sluiten
                  </button>
                )}
              </div>
              <p className="mt-2 text-[0.8rem] leading-relaxed sm:text-sm">
                Na Accepteren laden we Google Tag Manager en Google Analytics. Google verwerkt dan, ook buiten de EU,
                persoonsgegevens zoals een cookienummer, je IP-adres, apparaatgegevens en bekeken pagina&apos;s, om onze
                website te meten en verbeteren. Weiger je, dan werkt alles gewoon. Wijzigen of intrekken kan altijd via
                &ldquo;Cookie-instellingen&rdquo; onderaan de pagina. Noodzakelijke cookies gebruiken we altijd.{" "}
                <Link href="/privacy#cookies" className="font-medium underline underline-offset-4">
                  Lees meer over cookies
                </Link>
                .
              </p>
              {settingsOpen && choice !== null && (
                <p className="mt-2 text-[0.8rem] font-medium sm:text-sm" aria-live="polite">
                  Je huidige keuze: statistieken {choice === "granted" ? "geaccepteerd" : "geweigerd"}.
                </p>
              )}
            </div>
            {/* Weigeren en accepteren zijn bewust precies even groot en opvallend (eis van de AP). */}
            <div className="mt-3 grid shrink-0 grid-cols-2 gap-3 sm:mt-4">
              {(
                [
                  ["denied", "Weigeren"],
                  ["granted", "Accepteren"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => choose(value)}
                  className="rounded-full bg-forest px-4 py-3 text-sm font-medium text-paper transition hover:bg-forest-deep"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
