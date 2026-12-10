import type { CSSProperties, ReactNode } from "react";

/**
 * Onderdelen van het thema "groovy": kaarten met een golvende rand, madeliefjes en verticale gestapelde letters,
 * in de kleuren van een jaren-zeventigdrukwerkset (klaproos, lila, flamingo, olijf en babyblauw).
 */

/**
 * Pad van een afgeronde rechthoek met een doorlopende golf: de rand loopt via een afgeronde hoek, en de golf (een
 * sinus langs de omtrek, naar buiten en binnen) glijdt zonder knik rond de hoeken. Het aantal golven is een heel getal.
 */
function wavyPath(w: number, h: number, amp: number, wavelength: number, radius: number): string {
  const m = amp * 1.3; // marge zodat de golf binnen de viewBox blijft
  const x0 = m, y0 = m, x1 = w - m, y1 = h - m;
  const r = radius;
  const sx = x1 - x0 - 2 * r;
  const sy = y1 - y0 - 2 * r;
  const arc = (Math.PI / 2) * r;
  const L = 2 * sx + 2 * sy + 4 * arc;
  const n = Math.max(3, Math.round(L / wavelength));
  const steps = n * 18;
  // Punt en uitwaartse normaal op afstand s langs de omtrek, begonnen bovenaan links van het midden
  const at = (s: number): [number, number, number, number] => {
    let d = s;
    if (d < sx) return [x0 + r + d, y0, 0, -1];
    d -= sx;
    if (d < arc) { const a = d / r; return [x1 - r + r * Math.sin(a), y0 + r - r * Math.cos(a), Math.sin(a), -Math.cos(a)]; }
    d -= arc;
    if (d < sy) return [x1, y0 + r + d, 1, 0];
    d -= sy;
    if (d < arc) { const a = d / r; return [x1 - r + r * Math.cos(a), y1 - r + r * Math.sin(a), Math.cos(a), Math.sin(a)]; }
    d -= arc;
    if (d < sx) return [x1 - r - d, y1, 0, 1];
    d -= sx;
    if (d < arc) { const a = d / r; return [x0 + r - r * Math.sin(a), y1 - r + r * Math.cos(a), -Math.sin(a), Math.cos(a)]; }
    d -= arc;
    if (d < sy) return [x0, y1 - r - d, -1, 0];
    d -= sy;
    const a = d / r;
    return [x0 + r - r * Math.cos(a), y0 + r - r * Math.sin(a), -Math.cos(a), -Math.sin(a)];
  };
  const pts: string[] = [];
  for (let i = 0; i < steps; i++) {
    const s = (i / steps) * L;
    const [x, y, nx, ny] = at(s);
    const o = amp * Math.sin((2 * Math.PI * n * i) / steps);
    pts.push(`${(x + nx * o).toFixed(2)} ${(y + ny * o).toFixed(2)}`);
  }
  return `M${pts.join(" L")}Z`;
}

const PATH_TALL = wavyPath(100, 150, 2.3, 23, 16);
const PATH_WIDE = wavyPath(150, 100, 2.3, 23, 16);

/** Kaart met een golvende rand. De vorm rekt mee met de inhoud; `wide` kiest meer golven langs de lange zijde. */
export function WavyCard({
  children,
  fill = "var(--inv-surface)",
  stroke = "var(--inv-surfaceAlt)",
  strokeWidth = 10,
  wide = false,
  full = false,
  className = "",
  style,
}: {
  children?: ReactNode;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  wide?: boolean;
  /** De inhoud vult de hele kaart (voor een kaart met vaste hoogte). */
  full?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`relative ${className}`} style={style}>
      <svg aria-hidden="true" viewBox={wide ? "0 0 150 100" : "0 0 100 150"} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        <path d={wide ? PATH_WIDE : PATH_TALL} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className={full ? "absolute inset-0" : "relative"}>{children}</div>
    </div>
  );
}

/** Een madeliefje: witte bloemblaadjes met een gele hart. */
export function Daisy({ className = "", style, petal = "#ffffff", heart = "#f3c33c" }: { className?: string; style?: CSSProperties; petal?: string; heart?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className={className} style={style}>
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse key={i} cx="20" cy="8.6" rx="3.6" ry="8" fill={petal} transform={`rotate(${i * 36} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="5" fill={heart} />
    </svg>
  );
}

/** Woord met de letters onder elkaar, zoals "Party" en "rsvp" op de kaarten. */
export function Stack({ word, size = "3.6rem", className = "", style }: { word: string; size?: string; className?: string; style?: CSSProperties }) {
  return (
    <p aria-label={word} className={`leading-[0.82] ${className}`} style={{ fontFamily: "var(--inv-heading)", fontSize: size, ...style }}>
      {Array.from(word).map((c, i) => (
        <span key={i} aria-hidden="true" className="block">
          {c}
        </span>
      ))}
    </p>
  );
}
