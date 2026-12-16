import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import PUBLIC_PATHS from "@/lib/public-paths.json";

/**
 * Alleen openbare pagina's die in zoekmachines mogen komen. Voeg nieuwe landingspagina's en gidsen toe in
 * src/lib/public-paths.json: die lijst gebruikt ook scripts/indexnow.mjs.
 * Niet opnemen: /homepage (stuurt door naar de homepage), /binnenkort, inlog- en klantpagina's en /u/[token].
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({ url: new URL(path, SITE_URL).toString() }));
}
