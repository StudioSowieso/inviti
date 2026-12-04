import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Alleen openbare pagina's die in zoekmachines mogen komen. Voeg nieuwe landingspagina's en gidsen hier toe.
 * Niet opnemen: /homepage (stuurt door naar de homepage), /binnenkort, inlog- en klantpagina's en /u/[token].
 */
const PUBLIC_PATHS = ["/", "/digitale-trouwkaart", "/rsvp-bruiloft", "/save-the-date", "/wensenlijst-bruiloft", "/zo-werkt-het", "/themas", "/prijzen", "/contact", "/voorwaarden", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({ url: new URL(path, SITE_URL).toString() }));
}
