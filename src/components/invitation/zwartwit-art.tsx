import type { CSSProperties } from "react";

/**
 * Losse onderdelen van het thema "zwartwit": een zwart-wit foto, een stuk plakband, een met de hand getekende
 * cirkel en een korte lijn als scheiding. Kleuren komen uit de thema-variabelen (`--inv-*`).
 */

/** Een zwart-wit foto. Zonder foto staat er een greige vlak met een dun kader en een korte tekst. */
export function MonoPhoto({ src, className = "", style, ratio = "1 / 1", mono = true }: { src?: string; className?: string; style?: CSSProperties; ratio?: string; mono?: boolean }) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ aspectRatio: ratio, background: "var(--inv-surfaceAlt)", ...style }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 30%", ...(mono ? { filter: "grayscale(1) contrast(1.06)" } : {}) }} />
      ) : (
        <div className="absolute inset-[0.7rem] grid place-items-center border text-center" style={{ borderColor: "var(--inv-line)", color: "var(--inv-muted)" }}>
          <span className="text-[0.55rem] tracking-[0.3em] uppercase">Hier komt jullie foto</span>
        </div>
      )}
    </div>
  );
}

/** Doorschijnend plakband met licht gekartelde uiteinden. */
export function Tape({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none block ${className}`}
      style={{
        height: "1.7rem",
        background: "color-mix(in srgb, var(--inv-background) 70%, var(--inv-surfaceAlt))",
        opacity: 0.92,
        boxShadow: "0 1px 3px rgb(0 0 0 / 0.12)",
        clipPath: "polygon(0 0, 100% 0, 98.5% 25%, 100% 50%, 98.5% 75%, 100% 100%, 0 100%, 1.5% 75%, 0 50%, 1.5% 25%)",
        ...style,
      }}
    />
  );
}

/** Een onregelmatige cirkel met de hand om een dag in de kalender. */
export function HandCircle({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className={className} style={style} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M22 4.5C31.5 4 37.5 11.5 36.6 20.5 35.6 30.5 27.5 36.6 18.5 35.7 9 34.8 3.4 27 4.4 18.2 5.4 9.6 12.6 4.2 22.6 5.3" />
    </svg>
  );
}

/** Korte horizontale lijn tussen twee delen. */
export function Rule({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden="true" className={`block h-px w-12 ${className}`} style={{ background: "var(--inv-accent)", ...style }} />;
}
