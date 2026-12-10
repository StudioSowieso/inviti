/**
 * Bijsnijden van een foto. De instelling staat in het "#"-deel van de foto-URL (bijv. `…jpg#x=40&y=25&z=1.5&r=4:3`),
 * zodat hij overal meereist waar de foto zelf zit (opslaan, kopiëren naar een groep, Save the Date) en de browser
 * hem nooit naar de server stuurt.
 *  x, y = het punt dat in beeld moet blijven (0-100 %), z = zoom (1-3), r = beeldverhouding (alleen bij losse afbeeldingen).
 */
export type PhotoCrop = { x: number; y: number; zoom: number; ratio: string };

export const CROP_RATIOS = [
  { value: "", label: "Hele foto" },
  { value: "4:3", label: "Liggend" },
  { value: "1:1", label: "Vierkant" },
  { value: "3:4", label: "Staand" },
  { value: "16:9", label: "Breed" },
] as const;

const RATIO = /^\d{1,2}:\d{1,2}$/;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function parsePhoto(value: string): { url: string; crop: PhotoCrop } {
  const i = value.indexOf("#");
  const url = i === -1 ? value : value.slice(0, i);
  const p = new URLSearchParams(i === -1 ? "" : value.slice(i + 1));
  const num = (k: string, d: number) => {
    const n = Number(p.get(k));
    return p.has(k) && Number.isFinite(n) ? n : d;
  };
  const r = p.get("r") ?? "";
  return {
    url,
    crop: {
      x: clamp(Math.round(num("x", 50)), 0, 100),
      y: clamp(Math.round(num("y", 50)), 0, 100),
      zoom: clamp(Math.round(num("z", 1) * 10) / 10, 1, 3),
      ratio: RATIO.test(r) ? r : "",
    },
  };
}

export function isDefaultCrop(c: PhotoCrop) {
  return c.x === 50 && c.y === 50 && c.zoom === 1 && !c.ratio;
}

export function buildPhoto(url: string, crop: PhotoCrop): string {
  if (isDefaultCrop(crop)) return url;
  return `${url}#x=${crop.x}&y=${crop.y}&z=${crop.zoom}${crop.ratio ? `&r=${crop.ratio}` : ""}`;
}

/** Schoont een opgeslagen foto-URL op: alleen een geldig crop-deel blijft over. */
export function normalizePhoto(value: string): string {
  const { url, crop } = parsePhoto(value);
  return buildPhoto(url, crop);
}
