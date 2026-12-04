import type { CSSProperties } from "react";

/**
 * De knop "Klik om te openen" op de openingsschermen (envelop en doorkijk) van alle thema's.
 * Hij is alleen beeld: de klik wordt afgevangen door het scherm eromheen, zodat je overal kunt tikken.
 * Standaard in de knopkleuren van het thema; op donkere schermen geef je zelf lichte kleuren mee.
 */
export function OpenButton({
  opening = false,
  label = "Klik om te openen",
  background = "var(--inv-buttonBackground)",
  color = "var(--inv-buttonText)",
  className = "",
  style,
}: {
  opening?: boolean;
  label?: string;
  background?: string;
  color?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={`inv-open-button ${className}`}
      style={{ "--open-bg": background, background, color, opacity: opening ? 0 : 1, ...style } as CSSProperties}
    >
      {label}
    </span>
  );
}
