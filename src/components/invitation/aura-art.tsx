import type { CSSProperties, ReactNode } from "react";

/**
 * Onderdelen van het thema "aura": zachte, korrelige kleurverlopen (oranje, perzik, hemelsblauw en diepgroen),
 * een lichte papieren kaart, en een gloeiende bol met dunne baan. Kleuren komen uit de thema-variabelen:
 * accent = oranje, surfaceAlt = perzik/roze, envelope = hemelsblauw, footerBackground = diepgroen.
 */

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 .9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

/** Het kleurverloop zelf: vier zachte vlekken in de hoeken. `flip` draait de kleuren voor afwisseling. */
export function auraGradient(flip = false): string {
  const a = "var(--inv-accent)";
  const b = "var(--inv-surfaceAlt)";
  const c = "var(--inv-envelope)";
  const d = "var(--inv-footerBackground)";
  return flip
    ? `radial-gradient(70% 55% at 100% 0%, ${c} 0%, transparent 70%), radial-gradient(75% 60% at 0% 100%, ${a} 0%, transparent 72%), radial-gradient(60% 50% at 100% 100%, ${d} 0%, transparent 70%), linear-gradient(160deg, ${b}, ${b})`
    : `radial-gradient(75% 55% at 0% 0%, ${a} 0%, transparent 70%), radial-gradient(70% 55% at 100% 8%, ${c} 0%, transparent 70%), radial-gradient(60% 50% at 100% 100%, ${d} 0%, transparent 72%), radial-gradient(70% 55% at 0% 100%, ${b} 0%, transparent 70%), linear-gradient(160deg, ${b}, ${b})`;
}

/** Korrel over een kleurverloop, zoals gespoten verf op ruw papier. */
export function Grain({ opacity = 0.5 }: { opacity?: number }) {
  return <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: GRAIN, mixBlendMode: "soft-light", opacity }} />;
}

/** Vlak met kleurverloop en korrel; kinderen komen erboven. */
export function AuraField({ children, className = "", style, flip = false }: { children?: ReactNode; className?: string; style?: CSSProperties; flip?: boolean }) {
  return (
    <div className={`relative isolate overflow-hidden ${className}`} style={{ backgroundImage: auraGradient(flip), ...style }}>
      <Grain />
      <div className="relative">{children}</div>
    </div>
  );
}

/** Gloeiende bol met een dunne ellips-baan, zoals op het affiche met "AURA". */
export function Orb({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={`relative aspect-square ${className}`} style={style}>
      <div
        className="absolute inset-[10%] rounded-full"
        style={{
          backgroundImage: "radial-gradient(circle at 50% 50%, var(--inv-accent) 0%, color-mix(in srgb, var(--inv-accent) 55%, var(--inv-surfaceAlt)) 45%, transparent 72%)",
          filter: "blur(6px)",
        }}
      />
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" stroke="currentColor" strokeWidth=".35">
        <circle cx="50" cy="50" r="42" />
        <ellipse cx="50" cy="50" rx="48" ry="14" strokeDasharray="1 1.4" transform="rotate(-8 50 50)" />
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
