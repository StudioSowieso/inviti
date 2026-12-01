"use client";

import { useId, type CSSProperties, type ReactNode } from "react";

/**
 * Eigen tekeningen voor het thema "reis": vliegtuigje, wereldbol met vluchtroute, gestippelde route,
 * poststempel, hartje en streepjescode. Alles kleurt mee met `currentColor`.
 */

type ArtProps = { className?: string; style?: CSSProperties };

const PLANE = "M12 1c.9 0 1.5 1.1 1.5 2.6V9l8.7 5.2v2L13.5 13.6V19l2.5 1.9v1.4L12 21.2l-4 1.1v-1.4l2.5-1.9v-5.4l-8.7 2.6v-2L10.5 9V3.6C10.5 2.1 11.1 1 12 1Z";

/** Vliegtuigje van bovenaf; de neus wijst omhoog. */
export function Plane({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} fill="currentColor" aria-hidden="true">
      <path d={PLANE} />
    </svg>
  );
}

/** Wereldbol in lijnen met eenvoudige werelddelen en een gestippelde route die in Nederland begint en om de bol heen verdwijnt. */
export function Globe({ className, style }: ArtProps) {
  const clip = useId();
  return (
    <svg viewBox="0 0 220 200" className={className} style={style} fill="none" stroke="currentColor" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <circle cx="110" cy="104" r="84" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {/* werelddelen */}
        <g fill="currentColor" stroke="none" opacity="0.2">
          <path d="M33 62 48 43 70 32 94 30 101 39 88 45 92 55 80 60 83 71 70 76 66 88 73 96 66 99 55 90 47 92 38 80Z" />
          <path d="M73 101 87 103 99 113 111 118 108 132 99 141 96 156 86 170 82 184 77 168 79 149 70 134 66 117Z" />
          <path d="M126 44 141 33 160 36 170 47 160 51 164 60 151 62 146 70 136 66 128 71 121 63 129 57 123 52Z" />
          <path d="M123 80 139 75 156 79 163 90 176 94 167 105 165 120 155 135 149 150 139 152 136 137 130 126 131 112 118 107 114 94Z" />
          <path d="M174 52 196 56 204 74 192 84 183 76 172 78 168 66Z" />
          <path d="M104 27 116 24 122 31 112 37Z" />
        </g>
        {/* lengte- en breedtegraden */}
        <g strokeWidth="0.7" opacity="0.5">
          <ellipse cx="110" cy="104" rx="28" ry="84" />
          <ellipse cx="110" cy="104" rx="60" ry="84" />
          <path d="M110 20v168M26 104h168M36 66h148M36 142h148M60 40q50 14 100 0M60 168q50-14 100 0" />
        </g>
      </g>
      <circle cx="110" cy="104" r="84" strokeWidth="1.4" />
      {/* Vertrekpunt in Nederland; de route loopt over de Atlantische Oceaan om de bol heen, het eindpunt is niet te zien */}
      <g clipPath={`url(#${clip})`}>
        <path d="M133 49C110 30 60 46 10 128" strokeWidth="1.6" strokeDasharray="1 5" strokeLinecap="round" />
        <path d={PLANE} fill="currentColor" stroke="none" transform="translate(69.6 38.6) rotate(241 12 12)" />
      </g>
      <circle cx="133" cy="49" r="3.6" fill="currentColor" stroke="none" />
      <circle cx="133" cy="49" r="7" strokeWidth="0.9" opacity="0.6" />
    </svg>
  );
}

/** Gestippelde vluchtroute met een vliegtuigje aan het eind. `flip` spiegelt de route. */
export function FlightPath({ className, style, flip = false }: ArtProps & { flip?: boolean }) {
  return (
    <svg viewBox="0 0 320 70" className={className} style={{ ...style, transform: flip ? "scaleX(-1)" : style?.transform }} fill="none" aria-hidden="true">
      <path d="M4 22C34 56 70 62 108 44s52-30 62-16-16 30-24 16 20-22 52-6 54 22 84 8" stroke="currentColor" strokeWidth="1.3" strokeDasharray="4 5" strokeLinecap="round" />
      <path d={PLANE} fill="currentColor" transform="translate(284 30) rotate(66 12 12) scale(1.15)" />
    </svg>
  );
}

/** Ronde poststempel met tekst langs de rand en golflijnen ernaast (`waves`). */
export function Stamp({ top, bottom, waves = false, className, style }: ArtProps & { top: string; bottom: string; waves?: boolean }) {
  const id = useId();
  const fit = (text: string, max: number) => (text.length > max ? { textLength: 150, lengthAdjust: "spacingAndGlyphs" as const } : {});
  return (
    <svg viewBox={waves ? "0 0 230 110" : "0 0 110 110"} className={className} style={style} fill="none" stroke="currentColor" aria-hidden="true">
      <defs>
        <path id={`${id}a`} d="M17 55a38 38 0 0 1 76 0" />
        <path id={`${id}b`} d="M12 55a43 43 0 0 0 86 0" />
      </defs>
      <circle cx="55" cy="55" r="51" strokeWidth="1.6" />
      <circle cx="55" cy="55" r="47" strokeWidth="0.7" />
      <circle cx="55" cy="55" r="29" strokeWidth="0.9" strokeDasharray="2 2.6" />
      <g fill="currentColor" stroke="none" fontSize="10" letterSpacing="1" style={{ fontFamily: "var(--inv-body)", textTransform: "uppercase" }}>
        <text textAnchor="middle">
          <textPath href={`#${id}a`} startOffset="50%" {...fit(top, 14)}>
            {top}
          </textPath>
        </text>
        <text textAnchor="middle">
          <textPath href={`#${id}b`} startOffset="50%" {...fit(bottom, 16)}>
            {bottom}
          </textPath>
        </text>
      </g>
      <path d={PLANE} fill="currentColor" stroke="none" transform="translate(40 40) scale(1.25) rotate(45 12 12)" />
      {waves && (
        <g strokeWidth="1.3" strokeLinecap="round">
          {[34, 47, 60, 73].map((y) => (
            <path key={y} d={`M112 ${y}q14-7 28 0t28 0 28 0 28 0`} />
          ))}
        </g>
      )}
    </svg>
  );
}

export function Heart({ className, style, children }: ArtProps & { children?: ReactNode }) {
  return (
    <svg viewBox="0 0 24 22" className={className} style={style} fill="currentColor" aria-hidden="true">
      <path d="M12 21.5C6 17 .8 12.6.8 7.2.8 3.7 3.5 1 6.8 1c2.2 0 4.1 1.2 5.2 3 1.1-1.8 3-3 5.2-3 3.3 0 6 2.7 6 6.2 0 5.4-5.2 9.8-11.2 14.3Z" />
      {children}
    </svg>
  );
}

/** Sier-streepjescode: dezelfde namen geven altijd dezelfde streepjes. */
export function Barcode({ seed, className, style }: ArtProps & { seed: string }) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (let i = 0; x < 196; i++) {
    const n = (seed.charCodeAt(i % Math.max(1, seed.length)) || 7) * (i + 3);
    const w = 1 + (n % 3);
    bars.push({ x, w });
    x += w + 1.4 + ((n >> 2) % 2) * 1.4;
  }
  return (
    <svg viewBox="0 0 200 34" preserveAspectRatio="none" className={className} style={style} fill="currentColor" aria-hidden="true">
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y="0" width={b.w} height="34" />
      ))}
    </svg>
  );
}
