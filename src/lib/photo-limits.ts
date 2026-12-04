/**
 * Hoe groot een foto na comprimeren mag zijn. Geldt voor uploads (in de browser) en voor
 * foto's die we van een webshop ophalen (op de server), zodat opslag en dataverkeer klein blijven.
 */
export const PHOTO_PRESETS = {
  /** Foto's in de uitnodiging: soms schermvullend. */
  invitation: { maxEdge: 1600, targetBytes: 350_000 },
  /** Foto's op de wensenlijst: klein in beeld. */
  wish: { maxEdge: 1000, targetBytes: 150_000 },
} as const;

export type PhotoPreset = keyof typeof PHOTO_PRESETS;

/** Stappen waarin we kleiner proberen: eerst de kwaliteit omlaag, daarna ook de afmetingen. */
export const SIZE_STEPS = [1, 0.85, 0.7];
export const QUALITY_STEPS = [82, 74, 66];
