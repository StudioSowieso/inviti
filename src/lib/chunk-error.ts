"use client";

/**
 * Na een nieuwe versie van de app bestaan de oude codebestanden niet meer. Een pagina die nog openstond krijgt dan
 * een "chunk"-fout; alleen echt vernieuwen helpt.
 */
export function isChunkError(error: Error) {
  return /ChunkLoadError|Loading (CSS )?chunk [^ ]+ failed|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
    `${error.name} ${error.message}`,
  );
}

const KEY = "chunk-reload-at";
const WAIT_MS = 60_000;

/**
 * Vernieuwt de pagina automatisch, hooguit één keer per minuut zodat er geen eindeloze lus ontstaat.
 * Geeft terug of er vernieuwd wordt.
 */
export function reloadOnce() {
  try {
    const last = Number(window.sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < WAIT_MS) return false;
    window.sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // zonder opslag kunnen we een lus niet uitsluiten; dan beslist de gebruiker
    return false;
  }
  window.location.reload();
  return true;
}
