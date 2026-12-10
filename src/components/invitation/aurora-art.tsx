import type { CSSProperties, ReactNode } from "react";

/**
 * Onderdelen van het thema "aurora": grote, zachte kleurverlopen met korrel (gespoten verf op ruw papier), een
 * gloeiende bol met dunne baan en stervormige glinsteringen. Kleuren komen uit de thema-variabelen:
 * accent = oranje, surfaceAlt = roze, line = geel, envelope = hemelsblauw, footerBackground = diepgroen.
 */

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='.33 .33 .33 0 0  .33 .33 .33 0 0  .33 .33 .33 0 0  0 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

/** Het kleurverloop: zes zachte vlekken. `variant` verschuift de vlekken zodat opeenvolgende vlakken verschillen. */
export function auroraGradient(variant: 0 | 1 | 2 = 0): string {
  const o = "var(--inv-accent)";
  const p = "var(--inv-surfaceAlt)";
  const y = "var(--inv-line)";
  const b = "var(--inv-envelope)";
  const g = "var(--inv-footerBackground)";
  const base = "color-mix(in srgb, var(--inv-surfaceAlt) 45%, var(--inv-background))";
  const spots = [
    [
      [o, "70% 38% at 8% 6%"],
      [b, "60% 34% at 100% 2%"],
      [p, "55% 36% at 92% 46%"],
      [y, "55% 36% at 0% 56%"],
      [g, "65% 34% at 100% 100%"],
      [p, "60% 34% at 0% 100%"],
    ],
    [
      [b, "65% 40% at 0% 0%"],
      [o, "70% 40% at 100% 22%"],
      [y, "50% 36% at 0% 60%"],
      [p, "60% 36% at 70% 100%"],
      [g, "55% 34% at 0% 100%"],
      [o, "40% 30% at 100% 100%"],
    ],
    [
      [y, "65% 38% at 100% 0%"],
      [o, "65% 40% at 0% 30%"],
      [p, "60% 36% at 100% 62%"],
      [b, "55% 34% at 0% 96%"],
      [g, "50% 30% at 100% 100%"],
      [o, "40% 30% at 50% 100%"],
    ],
  ][variant];
  return `${spots.map(([c, at]) => `radial-gradient(${at}, ${c} 0%, transparent 100%)`).join(", ")}, linear-gradient(180deg, ${base}, ${base})`;
}

/** Korrel over een kleurverloop. */
export function Grain({ opacity = 0.55 }: { opacity?: number }) {
  return <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: GRAIN, mixBlendMode: "overlay", opacity }} />;
}

/** Vlak met kleurverloop en korrel; kinderen komen erboven. */
export function AuroraField({ children, className = "", style, variant = 0, shade = false, block }: { children?: ReactNode; className?: string; style?: CSSProperties; variant?: 0 | 1 | 2; shade?: boolean | number; block?: string }) {
  return (
    <div data-block={block} className={`relative isolate overflow-hidden ${className}`} style={{ backgroundImage: auroraGradient(variant), ...style }}>
      <Grain />
      {shade && <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: `rgb(90 40 20 / ${typeof shade === "number" ? shade : 0.07})` }} />}
      <div className="relative">{children}</div>
    </div>
  );
}

/** Gloeiende bol met een dunne ellips-baan, zoals op het affiche met "AURA". */
export function Orb({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={`relative isolate aspect-square ${className}`} style={style}>
      <div
        className="absolute inset-[6%] rounded-full"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 50%, var(--inv-accent) 0%, color-mix(in srgb, var(--inv-accent) 70%, var(--inv-line)) 38%, color-mix(in srgb, var(--inv-line) 70%, transparent) 62%, transparent 76%)",
          filter: "blur(5px)",
        }}
      />
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" stroke="currentColor" strokeWidth=".3">
        <circle cx="50" cy="50" r="44" />
        <ellipse cx="50" cy="50" rx="49" ry="14" strokeDasharray="1 1.3" transform="rotate(-7 50 50)" />
      </svg>
    </div>
  );
}

/** Een klein viertandig sterretje. */
export function Sparkle({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={className} style={style}>
      <path d="M10 0 C10.8 6.6 13.4 9.2 20 10 C13.4 10.8 10.8 13.4 10 20 C9.2 13.4 6.6 10.8 0 10 C6.6 9.2 9.2 6.6 10 0Z" fill="currentColor" />
    </svg>
  );
}
