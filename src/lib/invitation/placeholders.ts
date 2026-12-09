/**
 * Voorbeeldfoto's die in een blok staan zolang de gebruiker er zelf niets mee doet (`photo` is dan niet ingesteld).
 * Verwijdert de gebruiker de foto, dan wordt `photo` een lege tekst en blijft het blok zonder foto.
 */
export const HERO_PLACEHOLDER = "/images/lago-hero.jpg";
export const LOCATION_PLACEHOLDER = "/images/locatie-placeholder.jpg";
export const STORY_PLACEHOLDER = "/images/verhaal-placeholder.jpg";

/** Het voorbeeld dat bij een blok hoort: `undefined` (nog niets gekozen) geeft het voorbeeld, een lege tekst geeft geen foto. */
export const withPlaceholder = (photo: string | undefined, placeholder: string) => photo ?? placeholder;
