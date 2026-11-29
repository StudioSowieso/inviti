"use client";

import { useEffect } from "react";

const GTM_ID = "GTM-53X8X4ZP";
/** De GA4-property in de GTM-container. Gebeurtenissen die de app zelf verstuurt (zoals purchase) gaan hierheen. */
export const GA4_ID = "G-71N3VJ54BF";

type GtagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

/**
 * Zet Consent Mode klaar en laadt Google Tag Manager, één keer per paginabezoek. Alleen aanroepen als de bezoeker
 * statistieken heeft geaccepteerd: daarvoor wordt er niets van Google geladen, dus ook Google Analytics niet.
 *
 * Consent Mode: advertenties blijven altijd geweigerd, alleen statistieken staan aan. De regel met 'gtm.start' is
 * nodig om de paginaweergave-triggers in de GTM-container te laten afgaan. Met `pageSettings` kun je vooraf bepalen
 * wat Google als paginagegevens krijgt (bijvoorbeeld een adres zonder gevoelige parameters).
 *
 * Let op: alles in de GTM-container valt onder de keuze "statistieken". Voor advertentie- of volgtags is een eigen
 * toestemming in de banner nodig; zet die niet zomaar in de container.
 */
export function startGoogleTag(pageSettings?: Record<string, string>): (...args: unknown[]) => void {
  const w = window as GtagWindow;
  const dataLayer = (w.dataLayer = w.dataLayer || []);
  if (!w.gtag) {
    // gtag moet het `arguments`-object doorgeven; een gewone lijst herkent Google niet als opdracht.
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      dataLayer.push(arguments);
    };
  }
  const gtag = w.gtag;
  if (document.getElementById("gtm-js")) return gtag;

  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });
  gtag("consent", "update", { analytics_storage: "granted" });
  if (pageSettings) gtag("set", pageSettings);
  gtag("js", new Date());
  dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });

  const script = document.createElement("script");
  script.id = "gtm-js";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(script);
  return gtag;
}

/** Wordt alleen gerenderd als de bezoeker statistieken heeft geaccepteerd (zie cookie-consent.tsx). */
export function GoogleTagManager() {
  useEffect(() => {
    startGoogleTag();
  }, []);
  return null;
}
