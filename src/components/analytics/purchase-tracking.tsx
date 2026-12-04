"use client";

import { useEffect, useRef } from "react";
import { GA4_ID, startGoogleTag } from "@/components/analytics/google-tag-manager";
import { readConsent } from "@/lib/consent";

export type Purchase = {
  /** Betaalnummer van Stripe. GA4 telt dezelfde transactie daarmee niet dubbel. */
  transactionId: string;
  /** Bedrag in euro's, zoals de klant het heeft betaald. */
  value: number;
  currency: string;
  /** Betaling met een Stripe-testsleutel (preview). */
  test: boolean;
};

const NEXT = "/dashboard?betaald=1";
/** Zo lang wachten we hooguit op Google (bijvoorbeeld bij een adblocker). */
const MAX_WAIT_MS = 3000;

/** Volledig herladen, zodat Google Tag Manager niet meegaat naar de klantomgeving. */
const goOn = () => window.location.replace(NEXT);

/**
 * Verstuurt de GA4-gebeurtenis "purchase" na een gecontroleerde betaling en stuurt de klant daarna door.
 * Alleen met toestemming voor statistieken, en per betaling één keer in deze browser. Er gaan geen naam,
 * e-mailadres of gastgegevens mee.
 *
 * Voeg in GTM geen eigen GA4-tag voor "purchase" toe: dan wordt elke aankoop dubbel gemeld.
 */
export function PurchaseTracking({ transactionId, value, currency, test }: Purchase) {
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const key = `pm_purchase_${transactionId}`;
    let sent = false;
    try {
      sent = localStorage.getItem(key) !== null;
    } catch {
      // Opslag niet beschikbaar: GA4 herkent een dubbele melding aan het transactienummer.
    }
    if (sent || readConsent() !== "granted") return goOn();

    // Haal het sessienummer van Stripe uit de adresbalk voordat Google iets laadt, en geef ook niet door via welke
    // bank- of betaalpagina de klant terugkwam (anders lijkt die in GA4 de bron van het bezoek).
    const url = `${window.location.origin}${window.location.pathname}`;
    window.history.replaceState(null, "", url);
    const gtag = startGoogleTag({ page_location: url, page_referrer: `${window.location.origin}/` });

    let done = false;
    const finish = (delivered: boolean) => {
      if (done) return;
      done = true;
      if (delivered) {
        try {
          localStorage.setItem(key, "1");
        } catch {
          // Zie hierboven.
        }
      }
      // Een korte pauze, zodat het meetbericht de deur uit is voordat de pagina verdwijnt.
      window.setTimeout(goOn, delivered ? 800 : 0);
    };

    gtag("event", "purchase", {
      send_to: GA4_ID,
      transaction_id: transactionId,
      value,
      currency,
      items: [{ item_id: "volledige-versie", item_name: "Proost Mee volledige versie", price: value, quantity: 1 }],
      // Testbetalingen zijn zichtbaar in GA4 DebugView en met het filter "Developer traffic" buiten rapporten te houden.
      ...(test ? { debug_mode: true } : {}),
      event_callback: () => finish(true),
    });
    window.setTimeout(() => finish(false), MAX_WAIT_MS);
  }, [transactionId, value, currency, test]);

  return null;
}
