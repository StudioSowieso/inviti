/** Gedeelde regels en hulpfuncties voor de wensenlijst. */

export const MAX_WISH_ITEMS = 100;
export const MAX_NAME = 120;
export const MAX_DESCRIPTION = 600;
export const MAX_TITLE = 80;
export const MAX_INTRO = 600;
const MAX_PRICE_CENTS = 100_000_000;

export type ClaimResult = { ok: true; claimId: string; code: string } | { ok: false; error: string };
export type UndoResult = { ok: true } | { ok: false; error: string };
/** Wat een gast op de gastpagina kan doen. Ontbreekt dit (het voorbeeld in de app), dan doen de knoppen niets. */
export type WishActions = {
  claim: (itemId: string, email: string) => Promise<ClaimResult>;
  undo: (itemId: string, code: string) => Promise<UndoResult>;
};

export type WishItem = {
  id: string;
  name: string;
  description: string;
  priceCents: number | null;
  url: string;
  imageUrl: string;
  /** Kenmerk van het vinkje als een gast dit cadeau heeft afgevinkt. Zegt niets over wie. */
  claimId?: string;
};

const euro = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });

/** 4995 → "€ 49,95"; hele bedragen zonder ",00". */
export function formatPrice(cents: number | null) {
  if (cents === null) return "";
  return cents % 100 === 0 ? euro.format(cents / 100).replace(/,00$/, "") : euro.format(cents / 100);
}

/** 4995 → "49,95", voor in het invoerveld. */
export function priceInput(cents: number | null) {
  if (cents === null) return "";
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2).replace(".", ",");
}

/**
 * Leest een bedrag zoals mensen en webshops het schrijven: "49", "49,95", "€ 1.299,-", "1,299.95".
 * Leeg geeft null; onleesbaar geeft undefined.
 */
export function parsePrice(raw: string): number | null | undefined {
  let v = raw.replace(/€|eur|\s/gi, "").replace(/[,.][-–—]+$/, "");
  if (!v) return null;
  if (!/^\d[\d.,]*$/.test(v)) return undefined;
  // Het laatste scheidingsteken met 1 of 2 cijfers erachter is de komma; alle andere zijn duizendtallen.
  const decimal = /[.,](\d{1,2})$/.exec(v);
  const cents = decimal ? decimal[1].padEnd(2, "0") : "00";
  if (decimal) v = v.slice(0, decimal.index);
  if (!/^(\d+|\d{1,3}([.,]\d{3})+)$/.test(v)) return undefined;
  const total = Number(v.replace(/[.,]/g, "")) * 100 + Number(cents);
  return total <= MAX_PRICE_CENTS ? total : undefined;
}

/** Een link naar een artikel: alleen http(s) naar een echte domeinnaam; zonder "https://" erbij werkt ook. */
export function normalizeProductUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  let v = value.trim();
  if (!v || v.length > 2000 || /\s/.test(v)) return "";
  if (!/^https?:\/\//i.test(v)) {
    if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(v) || v.startsWith("/")) return "";
    v = `https://${v}`;
  }
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return "";
  }
  if (u.username || u.password || !/\.[a-z0-9-]{2,}$/i.test(u.hostname)) return "";
  const out = u.toString();
  return out.length <= 2000 ? out : "";
}

/** Controleert de cadeaus die uit de database komen voordat we ze tonen. */
export function normalizeWishItems(raw: unknown): WishItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_WISH_ITEMS).flatMap((r) => {
    const i = (r ?? {}) as Record<string, unknown>;
    if (typeof i.id !== "string" || typeof i.name !== "string") return [];
    return [
      {
        id: i.id,
        name: i.name,
        description: typeof i.description === "string" ? i.description : "",
        priceCents: typeof i.priceCents === "number" ? i.priceCents : null,
        url: normalizeProductUrl(i.url),
        imageUrl: typeof i.imageUrl === "string" && i.imageUrl.startsWith("https://") ? i.imageUrl : "",
        claimId: typeof i.claimId === "string" ? i.claimId : undefined,
      },
    ];
  });
}
