import { normalizeConfig } from "./invitation/defaults";
import type { Block, InvitationConfig } from "./invitation/types";

/**
 * De pagina van de wensenlijst, opgebouwd als een uitnodiging zodat het gekozen thema hem tekent: het beginscherm
 * met namen en datum, een tekstblok met titel en inleiding, de cadeaus (zie `WishlistView`) en de afsluiting.
 * Namen, datum, plaats, kleur, de foto van het beginscherm en de afsluiting komen uit de trouwuitnodiging.
 */
export function buildWishlistConfig(mainRaw: unknown, title: string, intro: string): InvitationConfig {
  const saved = (mainRaw as { blocks?: unknown } | null)?.blocks;
  const main = normalizeConfig(mainRaw);
  const find = <T extends Block["type"]>(type: T) => main.blocks.find((b) => b.type === type) as Extract<Block, { type: T }>;
  const savedHero = (Array.isArray(saved) ? saved : []).find((b) => (b as { type?: unknown })?.type === "hero");
  const hero = { ...find("hero"), ...(savedHero ? {} : { photo: undefined }), enabled: true, eyebrow: "Onze wensenlijst" };

  return {
    ...main,
    // Geen uitnodiging: sommige thema's laten dan teksten als "nodigen je uit" weg.
    kind: "save_the_date",
    animation: "none",
    blocks: [hero, { type: "text", id: "wensen", enabled: true, title, text: intro }, { ...find("footer"), enabled: true }],
  };
}
