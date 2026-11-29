/**
 * De cookiekeuze van een bezoeker voor websitestatistieken (Google Analytics via Google Tag Manager).
 * Zonder opgeslagen keuze geldt: geen toestemming. De keuze zelf staat in een functionele cookie.
 */
export type ConsentChoice = "granted" | "denied";

export const CONSENT_COOKIE = "pm_consent";

/** Verhoog dit als de doelen of ontvangers veranderen: bezoekers krijgen de vraag dan opnieuw. */
const CONSENT_VERSION = 1;

/** Na ongeveer 6 maanden vragen we het opnieuw. */
const MAX_AGE_SECONDS = 60 * 60 * 24 * 182;

/** Gebeurtenis waarmee de knop "Cookie-instellingen" de banner weer opent. */
export const OPEN_SETTINGS_EVENT = "pm:cookie-settings";

/** De waarde is "versie.keuze.tijdstip", bijvoorbeeld "1.granted.1795968000". */
export function readConsent(): ConsentChoice | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`));
  const [version, choice] = match?.[1].split(".") ?? [];
  if (Number(version) !== CONSENT_VERSION) return null;
  return choice === "granted" || choice === "denied" ? choice : null;
}

export function writeConsent(choice: ConsentChoice) {
  const value = `${CONSENT_VERSION}.${choice}.${Math.floor(Date.now() / 1000)}`;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${value}; Max-Age=${MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;
}

/**
 * Zet voor elke actieve Google Analytics-property de officiële uitschakelaar van Google aan (window['ga-disable-G-…']),
 * zodat er na het intrekken ook geen afsluitend meetbericht meer wordt verstuurd. De code staat in de cookienaam.
 */
export function disableAnalytics() {
  for (const [, code] of document.cookie.matchAll(/(?:^|; )_ga_([A-Z0-9]+)=/g)) {
    (window as unknown as Record<string, boolean>)[`ga-disable-G-${code}`] = true;
  }
}

/** Verwijdert de cookies van Google Analytics, op deze host en op het bovenliggende domein (waar GA ze meestal zet). */
export function deleteAnalyticsCookies() {
  const names = document.cookie
    .split("; ")
    .map((c) => c.split("=")[0])
    .filter((name) => /^(_ga($|_)|_gid$|_gat($|_)|_gac_|_gcl_)/.test(name));
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.slice(0, -1).map((_, i) => `; Domain=.${parts.slice(i).join(".")}`)];
  for (const name of names) {
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
  }
}
