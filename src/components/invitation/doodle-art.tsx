import type { CSSProperties, ReactNode } from "react";

/**
 * Handgetekende krabbels voor het thema "doodle": een dansend bruidspaar, ringen, taart, vaas, strik, glas,
 * hartjes en slingers. Alles is lijnwerk in currentColor; vlakken worden gevuld met --inv-fill zodat lijnen
 * erachter wegvallen. De lijnen zijn bewust een beetje onregelmatig, zoals met een pen getekend.
 */

type ArtProps = { className?: string; style?: CSSProperties };

const FILL = "var(--inv-fill, var(--inv-background))";

function Svg({ viewBox, className, style, sw = 1.6, children }: ArtProps & { viewBox: string; sw?: number; children: ReactNode }) {
  return (
    <svg viewBox={viewBox} aria-hidden="true" focusable="false" className={className} style={style} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

const HEART = "M0 -3 C-1 -7 -8 -7 -8 -1 C-8 4 -2 7 0 10 C2 7 8 4 8 -1 C8 -7 1 -7 0 -3Z";

/** Eén hartje. Past in 20 × 20. */
export function DoodleHeart({ className, style, filled }: ArtProps & { filled?: boolean }) {
  return (
    <Svg viewBox="-10 -9 20 20" className={className} style={style} sw={1.3}>
      <path d={HEART} fill={filled ? "currentColor" : "none"} />
    </Svg>
  );
}

/** Twee hartjes die tegen elkaar aan leunen. Past in 60 × 50. */
export function DoodleHearts({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 60 50" className={className} style={style}>
      <g transform="translate(21 24) rotate(-10) scale(1.7)">
        <path d={HEART} fill={FILL} />
        <path d="M-3 0 C-3 -2 -5 -2 -5 0" strokeWidth={0.6} />
      </g>
      <g transform="translate(40 24) rotate(10) scale(1.7)">
        <path d={HEART} fill={FILL} />
        <path d="M2 -1 L4 -1 M2 1 L4 1" strokeWidth={0.6} />
      </g>
      <path d="M30 6 L30 2 M24 8 L22 4 M36 8 L38 4" strokeWidth={1} />
    </Svg>
  );
}

/** Golvende lijn met hartjes in lussen, om blokken te verbinden. Past in 300 × 60. */
export function HeartLine({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 300 60" className={className} style={style} sw={1.4}>
      <path d="M0 38 C30 22 58 22 84 34 S140 48 170 34 S232 14 262 28 S292 34 300 30" />
      {[
        [58, 22, -14],
        [118, 41, 12],
        [178, 33, -8],
        [248, 22, 14],
      ].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y - 9}) rotate(${r}) scale(1.05)`}>
          <path d={HEART} fill={FILL} />
        </g>
      ))}
    </Svg>
  );
}

/** Twee in elkaar grijpende ringen. Past in 70 × 46. */
export function DoodleRings({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 70 46" className={className} style={style}>
      <circle cx="26" cy="28" r="15" />
      <circle cx="26" cy="28" r="11.5" strokeWidth={0.9} />
      <circle cx="44" cy="28" r="15" />
      <circle cx="44" cy="28" r="11.5" strokeWidth={0.9} />
      <path d="M44 13 L40 7 L44 3 L48 7Z" fill={FILL} />
      <path d="M52 6 L54 3 M56 10 L59 9" strokeWidth={0.9} />
    </Svg>
  );
}

/** Strik met twee linten. Past in 70 × 56. */
export function DoodleBow({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 70 56" className={className} style={style}>
      <path d="M35 18 C26 4 6 6 5 16 C4 26 22 26 35 18Z" fill={FILL} />
      <path d="M35 18 C44 4 64 6 65 16 C66 26 48 26 35 18Z" fill={FILL} />
      <path d="M14 14 C20 14 26 16 31 18 M56 14 C50 14 44 16 39 18" strokeWidth={0.9} />
      <path d="M34 20 C30 32 24 42 14 52 L22 50 L24 54 C30 46 33 36 35 24Z" fill={FILL} />
      <path d="M36 20 C40 32 46 42 56 52 L48 50 L46 54 C40 46 37 36 35 24Z" fill={FILL} />
      <rect x="31" y="15" width="8" height="8" rx="3" fill={FILL} />
    </Svg>
  );
}

/** Taart met twee lagen en bloemetjes op een voet. Past in 60 × 100. */
export function DoodleCake({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 60 100" className={className} style={style}>
      <path d="M30 20 C28 12 26 8 22 6 M30 20 C33 12 36 8 40 8 M30 20 L30 4" strokeWidth={1.1} />
      <circle cx="22" cy="6" r="3" fill={FILL} />
      <circle cx="40" cy="8" r="3" fill={FILL} />
      <circle cx="30" cy="4" r="3" fill={FILL} />
      <path d="M18 22 L42 22 L43 42 L17 42Z" fill={FILL} />
      <path d="M17 28 C21 32 25 28 29 32 C33 28 38 32 43 28" strokeWidth={1} />
      <path d="M8 44 L52 44 L54 68 L6 68Z" fill={FILL} />
      <path d="M6 52 C12 57 18 51 24 57 C30 51 36 57 42 51 C46 55 50 52 54 53" strokeWidth={1} />
      <path d="M2 70 L58 70 L52 76 L8 76Z" fill={FILL} />
      <path d="M30 76 L30 90 M20 96 C24 90 36 90 40 96Z" />
    </Svg>
  );
}

/** Fles met takjes en bloemetjes. Past in 50 × 100. */
export function DoodleVase({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 50 100" className={className} style={style}>
      <path d="M25 52 C24 40 22 30 16 20 M25 52 C26 38 30 26 36 16 M25 52 C25 36 26 22 26 8" strokeWidth={1.1} />
      {[
        [16, 18],
        [36, 14],
        [26, 8],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="2.2" />
          <path d="M0 -3 L0 -6 M3 0 L6 0 M0 3 L0 6 M-3 0 L-6 0" strokeWidth={1} />
        </g>
      ))}
      <path d="M20 52 L30 52 L30 56 C36 62 38 70 38 78 L38 94 C38 97 36 98 33 98 L17 98 C14 98 12 97 12 94 L12 78 C12 70 14 62 20 56Z" fill={FILL} />
      <path d="M15 76 C20 79 30 79 35 76" strokeWidth={0.9} />
    </Svg>
  );
}

/** Champagneglas met bubbels. Past in 40 × 60. */
export function DoodleCoupe({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 40 60" className={className} style={style}>
      <path d="M6 18 C6 32 14 36 20 36 C26 36 34 32 34 18Z" fill={FILL} />
      <path d="M6 18 L34 18" />
      <path d="M20 36 L20 52 M12 54 C16 50 24 50 28 54Z" />
      <circle cx="14" cy="26" r="1.6" strokeWidth={0.9} />
      <circle cx="21" cy="29" r="1.2" strokeWidth={0.9} />
      <circle cx="25" cy="23" r="1.6" strokeWidth={0.9} />
      <path d="M26 8 L26 3 M31 10 L34 6 M21 9 L19 5" strokeWidth={1} />
    </Svg>
  );
}

/** Lichtsnoer met lampjes. Past in 240 × 44. */
export function DoodleLights({ className, style }: ArtProps) {
  const xs = [20, 52, 84, 116, 148, 180, 212];
  const y = (x: number) => 8 + 16 * Math.pow(Math.sin((Math.PI * x) / 240), 1.4) * 0.9;
  return (
    <Svg viewBox="0 0 240 44" className={className} style={style} sw={1.3}>
      <path d={`M2 6 C60 ${y(60) + 10} 180 ${y(180) + 10} 238 6`} />
      {xs.map((x, i) => (
        <g key={x} transform={`translate(${x} ${y(x) + (i % 2 ? 4 : 2)})`}>
          <path d="M0 0 L0 4" />
          <circle cy="8" r="3.6" fill={FILL} />
        </g>
      ))}
    </Svg>
  );
}

/** Dansend bruidspaar. Past in 200 × 150. */
export function DoodleCouple({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 200 150" className={className} style={style} sw={1.8}>
      {/* bruid: jurk met gegolfde zoom en een opgeheven arm */}
      <path d="M128 52 C134 70 112 88 108 100 C118 104 124 100 130 104 C136 100 144 106 150 102 C156 106 162 100 170 100 C164 88 146 72 150 52Z" fill={FILL} />
      <path d="M118 96 C122 99 126 95 130 99 M140 99 C146 102 150 98 156 101" strokeWidth={1} />
      <path d="M130 52 C128 46 128 42 130 38 C134 34 146 34 148 40 C150 46 150 50 150 52" fill={FILL} />
      <circle cx="140" cy="28" r="9" fill={FILL} />
      <path d="M132 24 C134 16 146 14 150 22 C146 20 138 20 132 24Z" fill="currentColor" strokeWidth={0.6} />
      <circle cx="148" cy="17" r="4" fill={FILL} />
      <path d="M137 30 L137 31 M143 30 L143 31" strokeWidth={1.6} />
      <path d="M138 34 C140 36 142 36 144 34" strokeWidth={1} />
      <path d="M130 42 C124 34 120 26 112 20" />
      <path d="M150 44 C158 48 166 54 172 62" />
      <path d="M126 104 L124 128 L117 130 M148 104 L152 126 L160 126" />
      {/* bruidegom: pak met stropdas */}
      <circle cx="50" cy="24" r="9" fill={FILL} />
      <path d="M41 22 C42 12 56 10 60 20 C54 16 46 18 41 22Z" fill="currentColor" strokeWidth={0.6} />
      <path d="M46 26 L46 27 M53 26 L53 27" strokeWidth={1.6} />
      <path d="M47 30 C49 32 52 32 54 30" strokeWidth={1} />
      <path d="M38 40 C38 36 44 34 50 34 C56 34 62 36 62 40 L66 82 L36 82Z" fill={FILL} />
      <path d="M50 34 L50 50 M46 36 L50 50 L54 36" strokeWidth={1.1} />
      <path d="M50 38 L50 66" strokeWidth={0.9} />
      <path d="M62 40 C74 34 92 26 110 20" />
      <path d="M38 42 C34 54 32 64 34 72" />
      <path d="M40 82 L36 128 L26 130 M60 82 L66 124 L76 124" />
      <path d="M26 130 C28 126 34 126 36 128 M66 124 C68 121 74 121 76 124" strokeWidth={1.2} />
      {/* handen */}
      <circle cx="112" cy="20" r="2.6" fill={FILL} />
      {/* glans */}
      <path d="M96 8 L96 3 M102 10 L106 6 M90 10 L87 6" strokeWidth={1} />
    </Svg>
  );
}
