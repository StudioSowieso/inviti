"use client";

import type { CSSProperties } from "react";

/**
 * Eigen vormen voor het thema "terra": een regenboogboog van gestreepte banen en een compositie van
 * halve cirkels. De kleuren volgen het accent van het palet, zodat ze meeverkleuren.
 */

type ArtProps = { className?: string; style?: CSSProperties };

const mix = (pct: number) => `color-mix(in srgb, var(--inv-accent) ${pct}%, var(--inv-background))`;

/** Banen van donker naar licht, zoals de streepjesboog op de kaart. */
export const ARCH_TONES = ["var(--inv-accent)", mix(70), mix(45), mix(24), "var(--inv-accent)"];

/** Concentrische bogen: rechte zijkanten, ronde bovenkant. Past in een vierkant. */
export function ArchStripes({ className, style, colors = ARCH_TONES }: ArtProps & { colors?: string[] }) {
  const radii = [93, 78, 63, 48, 33];
  return (
    <svg viewBox="0 0 200 200" className={className} style={style} fill="none" aria-hidden="true" focusable="false">
      {radii.map((r, i) => (
        <path key={r} d={`M${100 - r} 200V${100}A${r} ${r} 0 0 1 ${100 + r} 100V200`} stroke={colors[i % colors.length]} strokeWidth="10" />
      ))}
    </svg>
  );
}

/** Een cirkel met twee halve cirkels eronder, in drie tinten. */
export function HalfMoons({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 160 200" className={className} style={style} aria-hidden="true" focusable="false">
      <circle cx="80" cy="58" r="50" fill={mix(40)} />
      <path d="M22 122h116a58 58 0 0 1-116 0Z" fill="var(--inv-accent)" />
      <path d="M44 158h72a36 36 0 0 1-72 0Z" fill={mix(24)} />
    </svg>
  );
}

/** Dunne verticale lijn, het terugkerende motief van de kaart. */
export function VRule({ className, style }: ArtProps) {
  return <span aria-hidden="true" className={className} style={{ display: "block", width: "0.3cqw", background: "var(--inv-accent)", ...style }} />;
}
