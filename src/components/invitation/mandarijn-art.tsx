import type { CSSProperties, ReactNode } from "react";

/**
 * Losse onderdelen van het thema "mandarijn": getekende bloemen (tulpen, madeliefjes, takjes), verticale strepen en een
 * halve cirkel. Kleuren komen uit de thema-variabelen: accent = oranje bloemen, surfaceAlt = geel, muted = groen.
 */

const ORANGE = "var(--inv-accent)";
const YELLOW = "var(--inv-surfaceAlt)";
const GREEN = "var(--inv-muted)";
const LEAF = "color-mix(in srgb, var(--inv-muted) 55%, var(--inv-surface))";
const PEACH = "color-mix(in srgb, var(--inv-accent) 24%, var(--inv-surface))";

/** Verticale banen in geel en papierkleur, zoals het kaartje met de oranje ovaal. */
export const STRIPES: CSSProperties = {
  backgroundColor: "var(--inv-background)",
  backgroundImage: "repeating-linear-gradient(90deg, var(--inv-surfaceAlt) 0 1.15rem, transparent 1.15rem 2.3rem)",
};

function TulipG() {
  return (
    <g>
      <path d="M30 46 C30 60 28 72 26 82" stroke={GREEN} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M29 66 C14 64 7 54 7 46 C20 48 28 56 29 66Z" fill={GREEN} />
      <path d="M29 58 C40 54 46 48 47 40 C37 41 30 48 29 58Z" fill={LEAF} />
      <path d="M30 48 C9 46 4 22 13 7 C24 13 30 30 30 48Z" fill={ORANGE} />
      <path d="M30 48 C51 46 56 22 47 7 C36 13 30 30 30 48Z" fill={ORANGE} />
      <path d="M30 48 C20 32 22 14 30 4 C38 14 40 32 30 48Z" fill={ORANGE} />
      <path d="M30 44 C24 32 26 18 30 10" stroke={PEACH} strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path d="M22 40 C15 34 12 24 15 15" stroke={PEACH} strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </g>
  );
}

function DaisyG({ fill = YELLOW }: { fill?: string }) {
  return (
    <g>
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <ellipse key={r} cx="20" cy="9.5" rx="5.6" ry="9" fill={fill} transform={`rotate(${r} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="4.2" fill={ORANGE} />
    </g>
  );
}

function SprigG() {
  const pairs = [86, 68, 50, 32, 16];
  return (
    <g>
      <path d="M20 98 C18 70 22 40 20 4" stroke={GREEN} strokeWidth="2" strokeLinecap="round" fill="none" />
      {pairs.map((y, i) => (
        <g key={y}>
          <ellipse cx="11" cy={y} rx="3.4" ry="8" fill={i % 2 ? LEAF : GREEN} transform={`rotate(-38 11 ${y})`} />
          <ellipse cx="29" cy={y - 5} rx="3.4" ry="8" fill={i % 2 ? GREEN : LEAF} transform={`rotate(38 29 ${y - 5})`} />
        </g>
      ))}
      <ellipse cx="20" cy="5" rx="3.2" ry="5.5" fill={LEAF} />
    </g>
  );
}

function BudG() {
  return (
    <g>
      <path d="M10 40 C10 26 12 14 14 6" stroke={GREEN} strokeWidth="2" strokeLinecap="round" fill="none" />
      <ellipse cx="14" cy="9" rx="5" ry="7" fill={ORANGE} />
      <path d="M11 11 C13 14 15 14 17 11" stroke={PEACH} strokeWidth="1.2" fill="none" />
    </g>
  );
}

/** Een staande kaart vol oranje tulpen, gele bloemetjes en groene takjes, zoals de bloemenkaart in het ontwerp. */
export function FloralCard({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 260" className={className} style={style}>
      <g transform="translate(0 112) rotate(-6 20 50) scale(1.05)"><SprigG /></g>
      <g transform="translate(160 20) rotate(12 20 50) scale(1.05)"><SprigG /></g>
      <g transform="translate(92 4) rotate(6 30 40) scale(1.55)"><TulipG /></g>
      <g transform="translate(12 78) rotate(-12 30 40) scale(1.4)"><TulipG /></g>
      <g transform="translate(112 148) rotate(10 30 40) scale(1.25)"><TulipG /></g>
      <g transform="translate(6 8) scale(1.05)"><DaisyG /></g>
      <g transform="translate(70 204) scale(1.15)"><DaisyG /></g>
      <g transform="translate(150 222) scale(.9)"><DaisyG /></g>
      <g transform="translate(44 150) scale(1.1)"><BudG /></g>
      <g transform="translate(84 112) scale(1.1)"><BudG /></g>
    </svg>
  );
}

/** Een smalle rand van takjes en bloemetjes langs de bovenkant van een kaart. */
export function FloralRow({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 300 64" preserveAspectRatio="xMidYMid meet" className={className} style={style}>
      <g transform="translate(6 18) rotate(-90 20 30) scale(.5)"><SprigG /></g>
      <g transform="translate(40 14) scale(.6)"><DaisyG /></g>
      <g transform="translate(84 2) scale(.55)"><TulipG /></g>
      <g transform="translate(130 6) rotate(-90 20 30) scale(.5)"><SprigG /></g>
      <g transform="translate(176 10) scale(.5)"><DaisyG fill={PEACH} /></g>
      <g transform="translate(214 2) scale(.55)"><TulipG /></g>
      <g transform="translate(258 14) scale(.6)"><DaisyG /></g>
    </svg>
  );
}

/** Eén klein bloemetje, als afsluiting onder een tekst. */
export function Bloom({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className={className} style={style}>
      <DaisyG />
    </svg>
  );
}

/** Een halve cirkel (zoals het oranje klepje met het papierklemmetje), met inhoud in het midden. */
export function HalfMoon({ children, className = "", style }: { children?: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`relative mx-auto flex items-end justify-center ${className}`} style={{ aspectRatio: "2 / 1", borderRadius: "999px 999px 0 0", background: ORANGE, ...style }}>
      {children}
    </div>
  );
}
