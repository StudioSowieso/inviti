import type { CSSProperties, ReactNode } from "react";

/**
 * Losse onderdelen van het thema "stijlvol": een foto in een boog, ovaal of pil met een dun kader erom, een korte
 * lijn met een stip en een scheidingslijn. Kleuren komen uit de thema-variabelen (`--inv-*`).
 */

export type PhotoShape = "pill" | "arch" | "oval";

const RADIUS: Record<PhotoShape, string> = { pill: "999px", arch: "999px 999px 0 0", oval: "50%" };

/** Een foto in een boog, ovaal of pil. Met `ring` staat er een dun kader op een afstandje omheen. */
export function ArchPhoto({
  src,
  shape = "pill",
  ratio = "1 / 1.5",
  ring = true,
  className = "",
  style,
  children,
}: {
  src?: string;
  shape?: PhotoShape;
  ratio?: string;
  ring?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const radius = RADIUS[shape];
  return (
    <div className={`relative ${className}`} style={style}>
      {ring && <span aria-hidden="true" className="pointer-events-none absolute -inset-[0.55rem] border" style={{ borderRadius: radius, borderColor: "var(--inv-accent)", opacity: 0.7 }} />}
      <div className="relative overflow-hidden" style={{ aspectRatio: ratio, borderRadius: radius, background: "var(--inv-surfaceAlt)" }}>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 35%" }} />
        ) : (
          <div className="absolute inset-0 grid place-items-center px-6 text-center" style={{ color: "var(--inv-muted)" }}>
            <span className="text-[0.55rem] tracking-[0.3em] uppercase">Hier komt jullie foto</span>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

/** Dunne verticale lijn, eventueel met een stip aan één kant (boven of onder de foto). */
export function Hair({ dot, className = "", style }: { dot?: "top" | "bottom"; className?: string; style?: CSSProperties }) {
  return (
    <span aria-hidden="true" className={`relative mx-auto block w-px ${className}`} style={{ background: "var(--inv-accent)", opacity: 0.75, ...style }}>
      {dot && <span className="absolute left-1/2 size-[0.34rem] -translate-x-1/2 rounded-full" style={{ [dot]: "-0.05rem", background: "var(--inv-accent)" }} />}
    </span>
  );
}

/** Korte horizontale lijn tussen twee delen. */
export function Rule({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden="true" className={`mx-auto block h-px w-10 ${className}`} style={{ background: "var(--inv-accent)", opacity: 0.7, ...style }} />;
}
