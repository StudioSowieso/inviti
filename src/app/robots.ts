import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * robots.txt. De regel voor "*" geldt voor alle bots, dus ook voor de zoekbots van AI-diensten
 * (zoals OAI-SearchBot, Claude-SearchBot en PerplexityBot).
 *
 * Let op: geef je een bot hier een eigen blok, dan negeert die bot het "*"-blok. Herhaal dan de disallow-regels.
 *
 * Inlog-, account- en klantpagina's staan hier bewust niet geblokkeerd: een zoekmachine moet een pagina
 * kunnen lezen om "noindex" te zien.
 */
export default function robots(): MetadataRoute.Robots {
  // Preview (en lokaal) is nooit voor zoekmachines.
  if (process.env.VERCEL_ENV !== "production") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/auth/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
