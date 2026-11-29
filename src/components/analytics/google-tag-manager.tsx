"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect } from "react";

const GTM_ID = "GTM-53X8X4ZP";

/**
 * Alleen op deze openbare pagina's laadt Google Tag Manager. Bewust niet op gastlinks (/u/[token]: de link zelf
 * geeft toegang tot de uitnodiging), in de klantomgeving, bij afrekenen en in admin. Nieuwe landingspagina's
 * en gidsen hier toevoegen.
 */
const MEASURED_PATHS = ["/", "/zo-werkt-het", "/themas", "/prijzen", "/voorwaarden", "/privacy", "/inloggen", "/account-aanmaken"];

/**
 * Toestemming staat standaard op "geweigerd": Google-tags plaatsen dan geen cookies. Een cookiebanner moet dit
 * later bijwerken met gtag('consent', 'update', ...). Let op: tags van andere partijen die je in de GTM-container
 * zet, houden hier niet vanzelf rekening mee; stel daarvoor in GTM toestemmingscontroles in.
 */
const SETUP = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied'
});
gtag('js', new Date());
`;

export function GoogleTagManager() {
  const measured = MEASURED_PATHS.includes(usePathname());

  // Een geladen script blijft actief als je binnen de site doorklikt. Gaat iemand van een openbare pagina naar een
  // niet-gemeten pagina, dan laden we die opnieuw, zonder Google Tag Manager.
  useEffect(() => {
    if (!measured && "google_tag_manager" in window) window.location.reload();
  }, [measured]);

  if (!measured) return null;

  return (
    <>
      <Script id="gtm-setup" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: SETUP }} />
      <Script id="gtm-js" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
    </>
  );
}
