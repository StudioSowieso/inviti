import type { CSSProperties, ReactNode } from "react";

/**
 * Onderdelen van het thema "groovy": kaarten met een golvende rand, madeliefjes en verticale gestapelde letters,
 * in de kleuren van een jaren-zeventigdrukwerkset (klaproos, lila, flamingo, olijf en babyblauw).
 */

/** Pad van een rechthoek met golvende randen in een viewBox van w x h; elke zijde heeft een heel aantal golven. */
function wavyPath(w: number, h: number, amp: number, nx: number, ny: number): string {
  const pts: string[] = [];
  const steps = 24;
  const off = amp * 1.2;
  const push = (x: number, y: number) => pts.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
  for (let i = 0; i <= nx * steps; i++) {
    const t = i / (nx * steps);
    push(off + t * (w - 2 * off), off + amp * Math.sin(2 * Math.PI * nx * t));
  }
  for (let i = 1; i <= ny * steps; i++) {
    const t = i / (ny * steps);
    push(w - off - amp * Math.sin(2 * Math.PI * ny * t), off + t * (h - 2 * off));
  }
  for (let i = 1; i <= nx * steps; i++) {
    const t = i / (nx * steps);
    push(w - off - t * (w - 2 * off), h - off - amp * Math.sin(2 * Math.PI * nx * t));
  }
  for (let i = 1; i < ny * steps; i++) {
    const t = i / (ny * steps);
    push(off + amp * Math.sin(2 * Math.PI * ny * t), h - off - t * (h - 2 * off));
  }
  return `M${pts.join(" L")}Z`;
}

const PATH_TALL = wavyPath(100, 150, 1.7, 5, 7);
const PATH_WIDE = wavyPath(150, 100, 1.7, 7, 5);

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
