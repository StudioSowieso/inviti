import { mergeBlocks, normalizeConfig } from "./defaults";
import { NO_PHOTO } from "./placeholders";
import type { Block, ExtraKind, InvitationAnimation, InvitationConfig } from "./types";

const ANIMATIONS: InvitationAnimation[] = ["envelope", "reveal", "none"];

/** De bewaarde animatie van een pagina; zonder keuze (ook bij oudere pagina's) geldt `fallback`. */
function savedAnimation(saved: unknown, fallback: InvitationAnimation): InvitationAnimation {
  const value = (saved as { animation?: unknown } | null)?.animation;
  return ANIMATIONS.includes(value as InvitationAnimation) ? (value as InvitationAnimation) : fallback;
}

export { savedAnimation };

/**
 * Save the Date en After Wedding. Beide zijn alleen een pagina met blokken: thema, kleuren en gegevens
 * (namen, datum, tijd, plaats) komen altijd uit de trouwuitnodiging en worden hier niet opgeslagen.
 * Er is geen RSVP. De openingsanimatie (envelop of doorkijk) is wel in te stellen en wordt bij de pagina bewaard.
 */
export const EXTRA_PAGES: Record<ExtraKind, { path: string; title: string }> = {
  save_the_date: { path: "/uitnodiging/save-the-date", title: "Save the Date" },
  after_wedding: { path: "/uitnodiging/after-wedding", title: "After Wedding" },
};

export function isExtraKind(value: unknown): value is ExtraKind {
  return value === "save_the_date" || value === "after_wedding";
}

/**
 * De blokken waarmee een nieuwe pagina begint. De lijst bepaalt ook welke blokken er mogelijk zijn.
 * Teksten die in de trouwuitnodiging al zijn ingevuld (zoals de locatie) staan alvast klaar.
 */
export function defaultExtraBlocks(kind: ExtraKind, main: InvitationConfig): Block[] {
  const fromMain = <T extends Block["type"]>(type: T) => main.blocks.find((b) => b.type === type) as Extract<Block, { type: T }>;
  const hero = fromMain("hero");
  const story = fromMain("story");
  const footer = fromMain("footer");

  if (kind === "save_the_date") {
    // Een Save the Date is een teaser: standaard alleen de hero (namen, titel, datum en plaats). De rest kan erbij.
    return [
      { ...hero, enabled: true, eyebrow: "Save the Date", tagline: undefined, label: undefined, detail: undefined },
      { ...fromMain("countdown"), enabled: false, eyebrow: "Nog even", title: "Zet de datum in je agenda" },
      { ...story, enabled: false },
      { ...fromMain("location"), enabled: false },
      { ...fromMain("program"), enabled: false },
      { ...fromMain("dresscode"), enabled: false },
      { ...footer, enabled: true },
    ];
  }

  return [
    { ...hero, enabled: true, eyebrow: "Wij zijn getrouwd", tagline: undefined, label: undefined, detail: undefined },
    {
      type: "text",
      id: "bedankt",
      enabled: true,
      title: "Bedankt",
      text: "Wat fijn dat je er was. Dankzij jullie werd het een dag om nooit te vergeten.",
    },
    {
      ...story,
      enabled: true,
      eyebrow: "Terugblik",
      title: "Wat een prachtige dag",
      text: "We genieten nog na van alle mooie woorden, de lieve cadeaus en het feest tot in de late uurtjes.",
      photo: NO_PHOTO,
    },
    { ...footer, enabled: true, closing: "Liefs," },
  ];
}

/** Opgeslagen (of ingestuurde) blokken, gecontroleerd. Zonder opgeslagen blokken: de begininhoud. */
export function normalizeExtraBlocks(kind: ExtraKind, raw: unknown, main: InvitationConfig): Block[] {
  const base = defaultExtraBlocks(kind, main);
  return Array.isArray(raw) && raw.length > 0 ? mergeBlocks(raw, base) : base;
}

/** De volledige configuratie voor de weergave: gegevens uit de trouwuitnodiging, eigen blokken en de gekozen animatie (zonder keuze: geen). */
export function buildExtraConfig(kind: ExtraKind, mainRaw: unknown, savedConfig: unknown): InvitationConfig {
  const main = normalizeConfig(mainRaw);
  const blocks = normalizeExtraBlocks(kind, (savedConfig as { blocks?: unknown } | null)?.blocks, main);
  return withHeroDetails({ ...main, kind, animation: savedAnimation(savedConfig, "none"), blocks });
}

/** Namen, datum of plaats die in de hero van deze pagina zelf zijn ingevuld, gaan voor die van de trouwuitnodiging. */
export function withHeroDetails(config: InvitationConfig): InvitationConfig {
  const hero = config.blocks.find((b) => b.type === "hero");
  if (!hero || hero.type !== "hero") return config;
  return {
    ...config,
    partner1: hero.partner1 || config.partner1,
    partner2: hero.partner2 || config.partner2,
    date: hero.date || config.date,
    city: hero.city || config.city,
  };
}

/**
 * Wat een gast ziet. `raw` komt uit `public_extra_invitation`: alleen de gegevens van de trouwuitnodiging en de
 * blokken die aan staan. Het aanvullen van ontbrekende blokken (nodig in de editor) mag hier niets toevoegen:
 * een blok dat het bruidspaar uit heeft gezet, zou dan weer verschijnen.
 */
export function buildGuestExtraConfig(kind: ExtraKind, raw: unknown): InvitationConfig {
  const saved = (raw as { blocks?: unknown } | null)?.blocks;
  const list = Array.isArray(saved) ? saved : [];
  const config = buildExtraConfig(kind, { ...(raw as object), blocks: undefined }, { blocks: list, animation: (raw as { animation?: unknown } | null)?.animation });
  const key = (b: { type?: unknown; id?: unknown }) => (b.type === "text" || b.type === "image" ? `${b.type}:${b.id}` : String(b.type));
  const wanted = new Set(list.map((b) => key((b ?? {}) as { type?: unknown; id?: unknown })));
  return { ...config, blocks: config.blocks.filter((b) => b.enabled && wanted.has(key(b))) };
}
