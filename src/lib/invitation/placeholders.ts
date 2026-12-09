/**
 * Voorbeeldfoto's die in een blok staan zolang de gebruiker er zelf niets mee doet (`photo` is leeg of niet ingesteld).
 * Verwijdert de gebruiker de foto bewust, dan staat er `NO_PHOTO` en blijft het blok zonder foto.
 * (Een lege tekst kan dus niet "bewust verwijderd" betekenen: oudere uitnodigingen hebben die voor "nog niets gekozen".)
 */
export const HERO_PLACEHOLDER = "/images/lago-hero.jpg";
export const LOCATION_PLACEHOLDER = "/images/locatie-placeholder.jpg";
export const STORY_PLACEHOLDER = "/images/verhaal-placeholder.jpg";

/** Opgeslagen waarde voor "de gebruiker wil hier bewust geen foto". */
export const NO_PHOTO = "none";

/** De foto die getoond wordt: de voorbeeldfoto zolang er niets is gekozen, niets bij `NO_PHOTO`. */
export const resolvePhoto = (photo: string | undefined, placeholder: string) => (photo === NO_PHOTO ? "" : photo || placeholder);

/** Wat de editor opslaat als de foto verandert: een lege keuze ("Verwijderen") wordt `NO_PHOTO`. */
export const storePhoto = (url: string) => (url === "" ? NO_PHOTO : url);
