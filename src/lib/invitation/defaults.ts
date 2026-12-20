import { SUPABASE_URL } from "@/lib/supabase/config";
import { normalizePhoto, parsePhoto } from "./photo-crop";
import { normalizeRsvpQuestions } from "@/lib/rsvp-questions";
import { normalizeLinkUrl, normalizeMapsUrl } from "./format";
import { HERO_PLACEHOLDER, LOCATION_PLACEHOLDER, NO_PHOTO, STORY_PLACEHOLDER } from "./placeholders";
import type {
  Block,
  DresscodeBlock,
  InvitationConfig,
  ProgramItem,
} from "./types";

export const PHOTO_BUCKET = "invitation-photos";
const PHOTO_PREFIX = `${SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/`;

/** Alleen foto's uit onze eigen bucket worden geaccepteerd; al het andere wordt leeg. */
export function photoUrl(value: unknown): string {
  if (typeof value !== "string" || value.length >= 400) return "";
  const { url } = parsePhoto(value);
  const isPlaceholder = url === HERO_PLACEHOLDER || url === LOCATION_PLACEHOLDER || url === STORY_PLACEHOLDER;
  if ((!url.startsWith(PHOTO_PREFIX) && !isPlaceholder) || /[\s"'<>]/.test(url)) return "";
  return normalizePhoto(value);
}

/** Voor blokken met een voorbeeldfoto: leeg of niet ingesteld = het voorbeeld, `NO_PHOTO` = bewust geen foto. */
function optionalPhoto(value: unknown): string | undefined {
  if (value === NO_PHOTO) return NO_PHOTO;
  return value === undefined || value === null ? undefined : photoUrl(value);
}

export const MAX_TEXT_BLOCKS = 10;
export const MAX_IMAGE_BLOCKS = 10;

/** Een willekeurig id voor een nieuw tekstblok. */
export function makeBlockId() {
  return Math.random().toString(36).slice(2, 8).padEnd(6, "x");
}

export function newTextBlock(id = makeBlockId()): Block {
  return {
    type: "text",
    id,
    enabled: true,
    title: "Goed om te weten",
    text: "Schrijf hier wat je met jullie gasten wilt delen.",
  };
}

/** Het blok Cadeauwensen: een tekstblok waarvan de knop naar de wensenlijst van het bruidspaar gaat. */
export function newGiftBlock(wishlistUrl = "", id = makeBlockId()): Block {
  return {
    type: "text",
    id,
    enabled: true,
    gift: true,
    title: "Cadeauwensen",
    text: "Jullie aanwezigheid is het mooiste cadeau. Willen jullie ons toch iets geven? Op onze wensenlijst vind je een paar ideeën.",
    buttonLabel: "Bekijk onze wensenlijst",
    buttonUrl: wishlistUrl,
  };
}

export function newImageBlock(id = makeBlockId()): Block {
  return { type: "image", id, enabled: true, photo: "", caption: "" };
}

/** Optionele tekst: een niet-lege tekst (bijgesneden) of undefined, zodat de standaardtekst van het thema geldt. */
function optStr(v: unknown, max: number): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;
}

export const MOVABLE_TYPES = ["countdown", "story", "program", "location", "dresscode", "rsvp"] as const;

export type Prefill = { partner1?: string; partner2?: string; date?: string };

const DEFAULT_PROGRAM: ProgramItem[] = [
  { time: "14:30", title: "Ontvangst", subtitle: "Welkom met bubbels" },
  { time: "15:00", title: "Ceremonie", subtitle: "Wij zeggen ja" },
  { time: "17:00", title: "Diner", subtitle: "Samen aan tafel" },
  { time: "20:30", title: "Feest", subtitle: "Dansen tot laat" },
];

export function defaultBlocks(): Block[] {
  return [
    { type: "hero", enabled: true, eyebrow: "Wij gaan trouwen" },
    { type: "countdown", enabled: true, eyebrow: "Nog even", title: "Aftellen tot de grote dag" },
    {
      type: "story",
      enabled: true,
      eyebrow: "Ons verhaal",
      title: "Van eerste koffie tot voor altijd",
      text: "Wat begon met een spontane koffie groeide uit tot reizen, lange diners en een thuis samen. Nu vieren we het volgende hoofdstuk graag met jullie.",
    },
    { type: "program", enabled: true, eyebrow: "De dag", title: "Programma & feest", items: DEFAULT_PROGRAM },
    {
      type: "location",
      enabled: true,
      eyebrow: "Waar",
      title: "Landgoed de Liefde",
      address:
        "Liefdeslaan 1\n1234 JA Hartenburg",
    },
    {
      type: "dresscode",
      enabled: true,
      eyebrow: "Wat trek je aan",
      title: "Summer formal",
      text: "Luchtige pakken, lange jurken en zachte natuurtinten. Laat wit en denim deze dag liever thuis.",
      colors: ["#c9b9a3", "#a39a84", "#7a8a73", "#e2d3c4", "#3d4a40"],
    },
    {
      type: "rsvp",
      enabled: true,
      eyebrow: "Laat je het weten",
      title: "Ben je erbij?",
      text: "We horen graag vóór 1 juni 2027 of je samen met ons proost, dineert en danst.",
      buttonLabel: "RSVP invullen",
    },
    { type: "footer", enabled: true, closing: "Liefs,", contactEmail: "" },
  ];
}

export function defaultConfig(prefill: Prefill = {}): InvitationConfig {
  return {
    version: 1,
    partner1: prefill.partner1?.trim() || "Emma",
    partner2: prefill.partner2?.trim() || "Finn",
    date: prefill.date || "2027-09-12",
    time: "15:00",
    city: "Hartenburg",
    animation: "envelope",
    palette: "standaard",
    blocks: defaultBlocks(),
    rsvpQuestions: normalizeRsvpQuestions(undefined),
  };
}

// ---------- Normaliseren van opgeslagen / ingestuurde configuratie ----------

const MAX_TEXT = 2000;
const MAX_ITEMS = 20;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

function str(v: unknown, fallback: string, max = MAX_TEXT) {
  return typeof v === "string" ? v.slice(0, max) : fallback;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function normalizeBlock(base: Block, raw: Record<string, unknown>): Block {
  const enabled =
    base.type === "hero" || base.type === "footer" ? true : typeof raw.enabled === "boolean" ? raw.enabled : base.enabled;

  switch (base.type) {
    case "hero":
      return { ...base, enabled, eyebrow: str(raw.eyebrow, base.eyebrow, 80), tagline: optStr(raw.tagline, 60), label: optStr(raw.label, 40), detail: optStr(raw.detail, 30), photo: optionalPhoto(raw.photo), bw: typeof raw.bw === "boolean" ? raw.bw : undefined, partner1: optStr(raw.partner1, 60), partner2: optStr(raw.partner2, 60), date: typeof raw.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : undefined, city: optStr(raw.city, 80) };
    case "countdown":
      return { ...base, enabled, eyebrow: str(raw.eyebrow, base.eyebrow, 80), title: str(raw.title, base.title, 120) };
    case "story":
      return {
        ...base,
        enabled,
        eyebrow: str(raw.eyebrow, base.eyebrow, 80),
        title: str(raw.title, base.title, 120),
        text: str(raw.text, base.text),
        photo: optionalPhoto(raw.photo),
        bw: typeof raw.bw === "boolean" ? raw.bw : undefined,
      };
    case "program": {
      const items = Array.isArray(raw.items)
        ? raw.items
            .filter(isRecord)
            .slice(0, MAX_ITEMS)
            .map((i) => ({
              time: str(i.time, "", 12),
              title: str(i.title, "", 120),
              subtitle: str(i.subtitle, "", 160),
            }))
        : base.items;
      return { ...base, enabled, eyebrow: str(raw.eyebrow, base.eyebrow, 80), title: str(raw.title, base.title, 120), items };
    }
    case "location":
      return {
        ...base,
        enabled,
        eyebrow: str(raw.eyebrow, base.eyebrow, 80),
        title: str(raw.title, base.title, 120),
        address: str(raw.address, base.address),
        mapsUrl: normalizeMapsUrl(raw.mapsUrl),
        routeLabel: optStr(raw.routeLabel, 30),
        photo: optionalPhoto(raw.photo),
        bw: typeof raw.bw === "boolean" ? raw.bw : undefined,
      };
    case "dresscode": {
      const colors = Array.isArray(raw.colors)
        ? raw.colors.filter((c): c is string => typeof c === "string" && HEX.test(c)).slice(0, 8)
        : (base as DresscodeBlock).colors;
      return {
        ...base,
        enabled,
        eyebrow: str(raw.eyebrow, base.eyebrow, 80),
        title: str(raw.title, base.title, 120),
        text: str(raw.text, base.text),
        colors,
      };
    }
    case "rsvp":
      return {
        ...base,
        enabled,
        eyebrow: str(raw.eyebrow, base.eyebrow, 80),
        title: str(raw.title, base.title, 120),
        text: str(raw.text, base.text),
        buttonLabel: str(raw.buttonLabel, base.buttonLabel, 40),
      };
    case "text":
    case "image":
      return base;
    case "footer":
      return { ...base, enabled, closing: str(raw.closing, base.closing, 40), contactEmail: str(raw.contactEmail, base.contactEmail, 120), contactLabel: optStr(raw.contactLabel, 40) };
  }
}

/** Blokken die je zo vaak mag toevoegen als je wilt (tot een maximum); ze hebben elk een eigen id. */
type RepeatableType = "text" | "image";

/**
 * Controleert opgeslagen blokken tegen de blokken die bij deze pagina horen (`base`). Onbekende bloktypes
 * vallen weg, ontbrekende vaste blokken worden aangevuld. Hero staat altijd eerst, footer altijd laatst.
 * Tekst- en afbeeldingsblokken mogen op elke pagina.
 */
export function mergeBlocks(rawList: unknown, base: Block[]): Block[] {
  const rawBlocks = Array.isArray(rawList) ? rawList.filter(isRecord) : [];
  const defaults = new Map(base.flatMap((b) => (b.type === "text" || b.type === "image" ? [] : [[b.type, b] as const])));
  const seen = new Set<string>();
  const ordered: Block[] = [];

  const ids: Record<RepeatableType, Set<string>> = { text: new Set(), image: new Set() };
  const limits: Record<RepeatableType, number> = { text: MAX_TEXT_BLOCKS, image: MAX_IMAGE_BLOCKS };
  for (const rb of rawBlocks) {
    if (rb.type === "text" || rb.type === "image") {
      const used = ids[rb.type];
      if (used.size >= limits[rb.type]) continue;
      let id = typeof rb.id === "string" && /^[a-z0-9]{4,12}$/.test(rb.id) && !used.has(rb.id) ? rb.id : "";
      for (let n = used.size + 1; !id; n++) if (!used.has(`t${n}xx`)) id = `t${n}xx`;
      used.add(id);
      const enabled = typeof rb.enabled === "boolean" ? rb.enabled : true;
      ordered.push(
        rb.type === "text"
          ? {
              type: "text",
              id,
              enabled,
              title: str(rb.title, "", 120),
              text: str(rb.text, ""),
              buttonLabel: str(rb.buttonLabel, "", 40),
              buttonUrl: normalizeLinkUrl(rb.buttonUrl),
              gift: rb.gift === true ? true : undefined,
            }
          : { type: "image", id, enabled, photo: photoUrl(rb.photo), caption: str(rb.caption, "", 200), bw: typeof rb.bw === "boolean" ? rb.bw : undefined },
      );
      continue;
    }
    const def = typeof rb.type === "string" ? defaults.get(rb.type as Exclude<Block["type"], RepeatableType>) : undefined;
    if (!def || seen.has(def.type)) continue;
    seen.add(def.type);
    ordered.push(normalizeBlock(def, rb));
  }
  // Eigen tekstblokken worden nooit aangevuld: wie er een weggooit, krijgt hem niet terug.
  for (const def of defaults.values()) {
    if (!seen.has(def.type)) ordered.push(normalizeBlock(def, {}));
  }

  const hero = ordered.filter((b) => b.type === "hero");
  const footer = ordered.filter((b) => b.type === "footer");
  const middle = ordered.filter((b) => b.type !== "hero" && b.type !== "footer");
  return [...hero, ...middle, ...footer];
}

/**
 * Maakt van onbekende JSON altijd een geldige configuratie. Ontbrekende of ongeldige velden
 * krijgen de standaardwaarde, zodat oudere uitnodigingen blijven werken als er blokken bijkomen.
 */
export function normalizeConfig(raw: unknown, prefill: Prefill = {}): InvitationConfig {
  const base = defaultConfig(prefill);
  if (!isRecord(raw)) return base;

  const date = typeof raw.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : base.date;
  const time = typeof raw.time === "string" && /^\d{2}:\d{2}$/.test(raw.time) ? raw.time : base.time;

  const blocks = mergeBlocks(raw.blocks, base.blocks);

  return {
    version: 1,
    partner1: str(raw.partner1, base.partner1, 60),
    partner2: str(raw.partner2, base.partner2, 60),
    date,
    time,
    city: str(raw.city, base.city, 80),
    animation: raw.animation === "none" || raw.animation === "reveal" ? raw.animation : "envelope",
    palette: typeof raw.palette === "string" && /^[a-z0-9-]{1,30}$/.test(raw.palette) ? raw.palette : "standaard",
    blocks,
    rsvpQuestions: normalizeRsvpQuestions(raw.rsvpQuestions),
    ...(typeof raw.customized === "boolean" ? { customized: raw.customized } : {}),
  };
}
