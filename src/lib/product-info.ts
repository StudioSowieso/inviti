import { parsePrice, MAX_DESCRIPTION, MAX_NAME } from "./wishlist";

/**
 * Leest titel, beschrijving, prijs en afbeelding uit de HTML van een productpagina. Eerst de gestructureerde
 * productgegevens (JSON-LD), dan de deelgegevens (Open Graph en dergelijke), dan de gewone paginatitel.
 */
export type ProductInfo = {
  name: string;
  description: string;
  priceCents: number | null;
  /** Staat er een prijs in een andere munt dan euro, dan vullen we die niet in. */
  foreignCurrency: string;
  imageUrl: string;
  /** Echte productgegevens gevonden (en niet alleen een paginatitel). */
  isProduct: boolean;
};

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", euro: "€", ndash: "–", mdash: "—", hellip: "…",
  eacute: "é", egrave: "è", ecirc: "ê", euml: "ë", iuml: "ï", ouml: "ö", uuml: "ü", agrave: "à", aacute: "á",
  ccedil: "ç", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", trade: "™", reg: "®", copy: "©", deg: "°", times: "×",
};

export function decodeEntities(s: string) {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (all, e: string) => {
    if (e[0] === "#") {
      const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : all;
    }
    return ENTITIES[e] ?? ENTITIES[e.toLowerCase()] ?? all;
  });
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  const text = decodeEntities(decodeEntities(value).replace(/<[^>]*>/g, " "))
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > max * 0.6 ? cut.lastIndexOf(" ") : cut.length).trim()}…`;
}

function attributes(tag: string) {
  const out: Record<string, string> = {};
  for (const m of tag.matchAll(/([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  }
  return out;
}

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);
const hasType = (o: Json, ...types: string[]) => list(o["@type"]).some((t) => typeof t === "string" && types.includes(t.replace(/^.*\//, "")));

function findProduct(node: unknown, depth = 0): Json | null {
  if (depth > 6) return null;
  if (Array.isArray(node)) {
    for (const n of node) {
      const found = findProduct(n, depth + 1);
      if (found) return found;
    }
    return null;
  }
  if (!isObject(node)) return null;
  if (hasType(node, "Product", "ProductGroup", "Book", "IndividualProduct", "ProductModel")) return node;
  for (const key of ["@graph", "mainEntity", "mainEntityOfPage", "itemListElement", "item"]) {
    const found = findProduct(node[key], depth + 1);
    if (found) return found;
  }
  return null;
}

function offerPrice(product: Json): { price: unknown; currency: string } | null {
  const offers = [...list(product.offers), ...list(product.hasVariant).flatMap((v) => (isObject(v) ? list(v.offers) : []))];
  for (const o of offers) {
    if (!isObject(o)) continue;
    const spec = list(o.priceSpecification).find(isObject);
    const nested = list(o.offers).find(isObject);
    const price = o.price ?? o.lowPrice ?? spec?.price ?? nested?.price;
    if (price === undefined || price === "") continue;
    const currency = o.priceCurrency ?? spec?.priceCurrency ?? nested?.priceCurrency;
    return { price, currency: typeof currency === "string" ? currency.toUpperCase() : "" };
  }
  return null;
}

function toCents(value: unknown): number | null {
  if (typeof value === "number") return value > 0 && value < 1_000_000 ? Math.round(value * 100) : null;
  if (typeof value !== "string") return null;
  const v = value.trim();
  // Machinenotatie ("49.9500") eerst, daarna de schrijfwijze van mensen ("1.299,95").
  if (/^\d+\.\d{3,}$/.test(v) && !/^\d{1,3}\.\d{3}$/.test(v)) return toCents(Number(v));
  const cents = parsePrice(v);
  return cents ? cents : null;
}

function imageFrom(value: unknown): string {
  for (const v of list(value)) {
    if (typeof v === "string" && v) return v;
    if (isObject(v)) {
      const url = v.url ?? v.contentUrl;
      if (typeof url === "string" && url) return url;
    }
  }
  return "";
}

function absolute(url: string, base: string) {
  if (!url) return "";
  try {
    const u = new URL(decodeEntities(url.trim()), base);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
  } catch {
    return "";
  }
}

export function extractProductInfo(html: string, pageUrl: string): ProductInfo {
  const meta = new Map<string, string>();
  for (const m of html.matchAll(/<meta\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)) {
    const a = attributes(m[0].slice(5, -1));
    const key = (a.property || a.name || a.itemprop || "").toLowerCase();
    if (key && a.content && !meta.has(key)) meta.set(key, a.content);
  }
  const first = (...keys: string[]) => keys.map((k) => meta.get(k)).find(Boolean) ?? "";

  let product: Json | null = null;
  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      product = findProduct(JSON.parse(m[1].trim()));
    } catch {
      continue;
    }
    if (product) break;
  }

  const offer = product ? offerPrice(product) : null;
  const metaPrice = first("product:price:amount", "og:price:amount", "product:sale_price:amount", "price");
  const itemprop = /<[a-z]+\b[^>]*itemprop\s*=\s*["']price["'][^>]*>/i.exec(html)?.[0];
  const priceRaw = offer?.price ?? (metaPrice || (itemprop ? attributes(itemprop.slice(1, -1)).content : ""));
  const currency = (offer?.currency || first("product:price:currency", "og:price:currency", "pricecurrency")).toUpperCase();
  const foreign = currency && currency !== "EUR" ? currency : "";

  const title = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "";
  const linkImage = /<link\b[^>]*rel\s*=\s*["']image_src["'][^>]*>/i.exec(html)?.[0];
  const image =
    imageFrom(product?.image) ||
    first("og:image:secure_url", "og:image", "og:image:url", "twitter:image", "twitter:image:src", "image") ||
    (linkImage ? attributes(linkImage.slice(5, -1)).href : "");

  const priceCents = foreign ? null : toCents(priceRaw);
  return {
    name: clean(product?.name, MAX_NAME) || clean(first("og:title", "twitter:title") || title, MAX_NAME),
    description: clean(product?.description, MAX_DESCRIPTION) || clean(first("og:description", "twitter:description", "description"), MAX_DESCRIPTION),
    priceCents,
    foreignCurrency: foreign,
    imageUrl: absolute(image, pageUrl),
    isProduct: !!product || priceCents !== null || meta.get("og:type")?.toLowerCase().startsWith("product") === true,
  };
}

/** Herkent de pagina's waarmee webshops automatische bezoekers tegenhouden. */
export function looksBlocked(status: number, info: ProductInfo) {
  if (status === 401 || status === 403 || status === 429 || status === 503) return true;
  return !info.isProduct && /robot check|just a moment|access denied|captcha|are you a human|toegang geweigerd|even geduld|pardon our interruption/i.test(info.name);
}

export function decodeHtml(body: Buffer, contentType: string) {
  const declared =
    /charset\s*=\s*["']?([\w-]+)/i.exec(contentType)?.[1] ?? /<meta[^>]+charset\s*=\s*["']?([\w-]+)/i.exec(body.subarray(0, 4096).toString("latin1"))?.[1] ?? "utf-8";
  try {
    return new TextDecoder(declared).decode(body);
  } catch {
    return new TextDecoder("utf-8").decode(body);
  }
}

/** Het bestandstype aan de hand van de eerste bytes; alleen wat onze opslag accepteert. */
export function imageType(b: Buffer): { mime: string; ext: string } | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: "image/png", ext: "png" };
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return { mime: "image/webp", ext: "webp" };
  return null;
}
