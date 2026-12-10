"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import type { ThemeColors } from "@/lib/invitation/types";

/**
 * Decor voor het thema "burgundy": poederblauw papier met bordeaux strepen, een kaart met golvende rand
 * (zoals een ouderwets etiket) en typemachinetekst. Alle kleuren komen uit het thema:
 * text = bordeaux, background = poederblauw, surface = crème, footerBackground = diepste bordeaux.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;

/** Verticale strepen in bordeaux en poederblauw (stilstaand). Breedte van een streep is 1/13 van het vlak zelf. */
export function BurgStripes({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        backgroundColor: col("background"),
        // Altijd 13 strepen over de breedte (begint en eindigt met bordeaux), dus op elk scherm even breed en in dezelfde kleur aan de randen.
        backgroundImage: `repeating-linear-gradient(90deg, ${col("text")} 0, ${col("text")} calc(100% / 13), transparent calc(100% / 13), transparent calc(200% / 13))`,
        ...style,
      }}
    />
  );
}

/**
 * Golvende rechthoek als SVG-pad (viewBox 0 0 100 100): de rand golft en loopt in de hoeken in één vloeiende
 * bocht door naar de volgende zijde, dus zonder afgesneden stukjes of knikken.
 */
function wavyPath(amp: number, waves: [number, number]) {
  type Point = [number, number];
  const N = 40;
  const [wx, wy] = waves;
  const r = 10; // zo ver voor de hoek begint de bocht
  const span = 100 - 2 * r;
  const edge = (t: number, w: number, phase: number) => amp * Math.sin(t * Math.PI * 2 * w + phase);
  // Boven, rechts, onder, links: met de klok mee, elk van t = 0 tot 1.
  const sides: ((t: number) => Point)[] = [
    (t) => [r + span * t, 2.6 + edge(t, wx, 0)],
    (t) => [97.4 + edge(t, wy, 1.2), r + span * t],
    (t) => [100 - r - span * t, 97.4 + edge(t, wx, 2.4)],
    (t) => [2.6 + edge(t, wy, 3.6), 100 - r - span * t],
  ];
  const xy = ([x, y]: Point) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  /** Raaklijn (eenheidsvector) van een zijde op plek t. */
  const direction = (side: (t: number) => Point, t: number): Point => {
    const [ax, ay] = side(t - 0.0001);
    const [bx, by] = side(t + 0.0001);
    const length = Math.hypot(bx - ax, by - ay);
    return [(bx - ax) / length, (by - ay) / length];
  };

  let d = `M${xy(sides[0](0))}`;
  sides.forEach((side, k) => {
    for (let i = 1; i <= N; i++) d += `L${xy(side(i / N))}`;
    const next = sides[(k + 1) % sides.length];
    const from = side(1);
    const to = next(0);
    const out = direction(side, 1);
    const into = direction(next, 0);
    // Bocht die in dezelfde richting vertrekt en aankomt als de twee zijden.
    const handle = Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.42;
    d += `C${xy([from[0] + out[0] * handle, from[1] + out[1] * handle])} ${xy([to[0] - into[0] * handle, to[1] - into[1] * handle])} ${xy(to)}`;
  });
  return `${d}Z`;
}

export const WAVY = wavyPath(1.6, [2, 3]);

/** Kaart met golvende rand: crème vlak met een rand in de kleur van het papier eromheen. */
export function WavyCard({
  children,
  className = "",
  style,
  fill = "surface",
  stroke = "background",
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  fill?: keyof ThemeColors;
  stroke?: keyof ThemeColors;
}) {
  return (
    <div className={`relative ${className}`} style={style}>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path d={WAVY} fill={col(fill)} stroke={col(stroke)} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}

/** Golvend fotokader: de foto (of een vervanger) wordt in dezelfde golfvorm bijgesneden. */
export function WavyFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={`relative ${className}`}>
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          <clipPath id={`wf${id}`} clipPathUnits="objectBoundingBox">
            <path d={WAVY} transform="scale(0.01)" />
          </clipPath>
        </defs>
      </svg>
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `url(#wf${id})` }}>
        {children}
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path d={WAVY} fill="none" stroke={col("surface")} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

/** Twee kersen aan een steeltje, met een crème rand zodat ze loskomen van de bordeaux strepen. */
export function Cherries({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 80 90" aria-hidden="true" className={className} style={{ overflow: "visible", ...style }}>
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M30 56C32 38 40 20 54 6M52 60C52 40 52 24 54 6" fill="none" stroke={col("surface")} strokeWidth={6} />
        <path d="M30 56C32 38 40 20 54 6M52 60C52 40 52 24 54 6" fill="none" stroke={col("footerBackground")} strokeWidth={2.4} />
        <path d="M54 6C62 0 72 2 76 10C68 14 60 12 54 6Z" fill={col("accent")} stroke={col("surface")} strokeWidth={3} />
        <circle cx="26" cy="64" r="17" fill={col("footerBackground")} stroke={col("surface")} strokeWidth={3.5} />
        <circle cx="54" cy="68" r="17" fill={col("footerBackground")} stroke={col("surface")} strokeWidth={3.5} />
        <path d="M18 58C19 54 22 52 25 52" fill="none" stroke={col("surface")} strokeWidth={2.6} opacity={0.85} />
        <path d="M46 62C47 58 50 56 53 56" fill="none" stroke={col("surface")} strokeWidth={2.6} opacity={0.85} />
      </g>
    </svg>
  );
}
