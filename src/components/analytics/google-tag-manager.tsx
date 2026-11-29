"use client";

import Script from "next/script";

const GTM_ID = "GTM-53X8X4ZP";

/**
 * Wordt alleen gerenderd als de bezoeker statistieken heeft geaccepteerd (zie cookie-consent.tsx). Daarvoor wordt er
 * niets van Google geladen, dus ook Google Analytics niet.
 *
 * Consent Mode: advertenties blijven altijd geweigerd, alleen statistieken staan aan. De regel met 'gtm.start' is
 * nodig om de paginaweergave-triggers in de GTM-container te laten afgaan.
 *
 * Let op: alles in de GTM-container valt nu onder de keuze "statistieken". Voor advertentie- of volgtags is een
 * eigen toestemming in de banner nodig; zet die niet zomaar in de container.
 */
const SETUP = `
window.dataLayer = window.dataLayer || [];
window.gtag = function(){dataLayer.push(arguments);};
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied'
});
gtag('consent', 'update', { analytics_storage: 'granted' });
gtag('js', new Date());
dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
var s = document.createElement('script');
s.id = 'gtm-js';
s.async = true;
s.src = 'https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';
document.head.appendChild(s);
`;

export function GoogleTagManager() {
  return <Script id="gtm-setup" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: SETUP }} />;
}
