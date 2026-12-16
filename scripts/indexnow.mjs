/**
 * IndexNow: meldt na elke productiebuild de openbare pagina's aan bij Bing, Yandex en andere zoekmachines
 * die IndexNow ondersteunen (Google doet niet mee). Draait via "postbuild" in package.json.
 *
 * - Alleen op Vercel Production (VERCEL_ENV=production); preview en lokaal doen niets.
 * - De sleutel is openbaar volgens de IndexNow-regels: public/<sleutel>.txt bewijst dat de site van ons is.
 * - Mislukt het melden, dan gaat de build gewoon door.
 */
import { readFile } from "node:fs/promises";

const SITE_URL = "https://www.proostmee.nl";
const KEY = "c55c279a9e71b238dfd3bd00fd8853d5";

async function main() {
  if (process.env.VERCEL_ENV !== "production") {
    console.log("[indexnow] Overgeslagen: geen productiebuild.");
    return;
  }
  const paths = JSON.parse(await readFile(new URL("../src/lib/public-paths.json", import.meta.url), "utf8"));
  const urlList = paths.map((p) => new URL(p, SITE_URL).toString());

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE_URL).host, key: KEY, keyLocation: `${SITE_URL}/${KEY}.txt`, urlList }),
    signal: AbortSignal.timeout(10_000),
  });
  // 200 = ontvangen, 202 = ontvangen maar sleutel nog niet gecontroleerd. Beide zijn goed.
  console.log(`[indexnow] ${urlList.length} pagina's gemeld, antwoord ${res.status}.`);
}

main().catch((err) => console.warn(`[indexnow] Melden mislukt, build gaat door: ${err?.message ?? err}`));
