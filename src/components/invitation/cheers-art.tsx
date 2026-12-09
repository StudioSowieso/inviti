import type { CSSProperties, ReactNode } from "react";

/** Gesloten golvende lijn rond een rechthoek (viewBox 0 0 w h), zoals het kader om de foto op de kaart. */
export function wavyRectPath(w: number, h: number, amp = 2.6, waves = 11, inset = 4) {
  const x0 = inset, y0 = inset, x1 = w - inset, y1 = h - inset;
  const rw = x1 - x0, rh = y1 - y0, per = 2 * (rw + rh);
  const N = 320;
  const pts: string[] = [];
  for (let i = 0; i < N; i++) {
    const s = (i / N) * per;
    let x: number, y: number, nx: number, ny: number;
    if (s < rw) { x = x0 + s; y = y0; nx = 0; ny = -1; }
    else if (s < rw + rh) { x = x1; y = y0 + (s - rw); nx = 1; ny = 0; }
    else if (s < 2 * rw + rh) { x = x1 - (s - rw - rh); y = y1; nx = 0; ny = 1; }
    else { x = x0; y = y1 - (s - 2 * rw - rh); nx = -1; ny = 0; }
    const o = amp * Math.sin((i / N) * Math.PI * 2 * waves);
    pts.push(`${(x + nx * o).toFixed(2)} ${(y + ny * o).toFixed(2)}`);
  }
  return `M${pts.join(" L")} Z`;
}

const FRAME = wavyRectPath(100, 128);

/**
 * Een foto in zwart-wit met een golvende lijn eromheen. Zonder foto staat er een zacht vlak met een hartje.
 * De lijnkleur is `--inv-surfaceAlt`.
 */
export function WavyPhoto({ src, className = "", style, children, mono = true }: { src?: string; className?: string; style?: CSSProperties; children?: ReactNode; mono?: boolean }) {
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: "100 / 128", ...style }}>
      <div className="absolute overflow-hidden" style={{ inset: "7% 9% 9% 9%", background: "color-mix(in srgb, var(--inv-text) 14%, var(--inv-background))" }}>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={mono ? { filter: "grayscale(1) contrast(1.05)" } : undefined} />
        ) : (
          <Heart className="absolute top-1/2 left-1/2 w-[18%] -translate-x-1/2 -translate-y-1/2" style={{ color: "var(--inv-accent)" }} />
        )}
      </div>
      <svg aria-hidden="true" viewBox="0 0 100 128" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        <path d={FRAME} stroke="var(--inv-surfaceAlt)" strokeWidth="2.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: "3px" }} />
      </svg>
      {children}
    </div>
  );
}

/** Klein getekend hartje. */
export function Heart({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 22" aria-hidden="true" className={className} style={style} fill="currentColor">
      <path d="M12 21C5 15.6 1.5 12 1.5 7.6 1.5 4.4 3.9 2 6.9 2c2 0 3.9 1 5.1 3C13.2 3 15.1 2 17.1 2c3 0 5.4 2.4 5.4 5.6 0 4.4-3.5 8-10.5 13.4Z" />
    </svg>
  );
}
