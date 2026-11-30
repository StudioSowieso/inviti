import type { CSSProperties, ReactNode } from "react";

/**
 * Handgetekende krabbels voor het thema "doodle": een dansend bruidspaar, ringen, taart, vaas, strik, glas,
 * hartjes en slingers. Alles is lijnwerk in currentColor; vlakken worden gevuld met --inv-fill zodat lijnen
 * erachter wegvallen. De lijnen zijn bewust een beetje onregelmatig, zoals met een pen getekend.
 */

type ArtProps = { className?: string; style?: CSSProperties };

const FILL = "var(--inv-fill, var(--inv-background))";

function Svg({ viewBox, className, style, sw = 1.05, children }: ArtProps & { viewBox: string; sw?: number; children: ReactNode }) {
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
    <Svg viewBox="0 0 70 46" className={className} style={style} sw={1.3}>
      <circle cx="25" cy="29" r="14.5" />
      <circle cx="25" cy="29" r="11.5" strokeWidth={0.7} />
      <circle cx="45" cy="29" r="14.5" />
      <circle cx="45" cy="29" r="11.5" strokeWidth={0.7} />
      <path d="M45 15 L41 9 L45 4 L49 9Z" fill={FILL} />
      <path d="M43 9 L47 9 M45 4 L45 15" strokeWidth={0.6} />
    </Svg>
  );
}

/** Strik met twee linten. Past in 70 × 56. */
export function DoodleBow({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 70 56" className={className} style={style}>
      <path d="M35 18 C28 6 12 4 7 11 C3 18 14 25 35 19Z" fill={FILL} />
      <path d="M35 18 C42 6 58 4 63 11 C67 18 56 25 35 19Z" fill={FILL} />
      <path d="M12 12 C18 13 26 15 32 18 M58 12 C52 13 44 15 38 18 M10 17 C18 18 26 18 32 19 M60 17 C52 18 44 18 38 19" strokeWidth={0.6} />
      <path d="M33 21 C30 32 25 43 16 52 L24 50 L26 55 C32 46 35 36 36 24Z" fill={FILL} />
      <path d="M37 21 C40 32 45 43 54 52 L46 50 L44 55 C38 46 35 36 34 24Z" fill={FILL} />
      <rect x="31" y="15" width="8" height="8" rx="3" fill={FILL} />
    </Svg>
  );
}

function Flower({ x, y, r = 3.2 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r} rx={r * 0.55} ry={r * 0.8} transform={`rotate(${a})`} fill={FILL} strokeWidth={0.7} />
      ))}
      <circle r={r * 0.28} strokeWidth={0.6} />
    </g>
  );
}

/** Taart met twee lagen, bloemen en een takje op een voet. Past in 60 × 100. */
export function DoodleCake({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 60 100" className={className} style={style}>
      <path d="M30 24 C26 16 22 12 17 12 M30 24 C34 16 38 11 44 12 M30 24 L30 8" strokeWidth={0.8} />
      <path d="M17 12 C14 8 17 5 21 7 C21 10 19 12 17 12Z M44 12 C47 8 44 5 40 7 C40 10 42 12 44 12Z" fill={FILL} strokeWidth={0.7} />
      <Flower x={30} y={6} r={4} />
      <Flower x={21} y={16} r={2.6} />
      <Flower x={40} y={17} r={2.6} />
      <path d="M19 24 L41 24 L42 44 L18 44Z" fill={FILL} />
      <path d="M18 30 C21 34 24 30 27 34 C30 30 34 34 37 30 C39 33 41 31 42 31" strokeWidth={0.7} />
      <path d="M9 46 L51 46 L53 70 L7 70Z" fill={FILL} />
      <path d="M7 54 C11 59 16 53 21 59 C26 53 31 59 36 53 C41 59 46 53 53 55" strokeWidth={0.7} />
      <path d="M3 72 L57 72 L51 78 L9 78Z" fill={FILL} />
      <path d="M30 78 L30 90 M21 96 C25 91 35 91 39 96Z" />
    </Svg>
  );
}

/** Fles met bloemetjes en blaadjes. Past in 50 × 100. */
export function DoodleVase({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 50 100" className={className} style={style}>
      <path d="M25 54 C24 42 21 30 14 20 M25 54 C26 40 31 28 37 18 M25 54 C25 38 26 24 25 10" strokeWidth={0.9} />
      <path d="M22 44 C16 42 14 38 15 34 C20 35 22 39 22 44Z M28 40 C34 38 36 34 35 30 C30 31 28 35 28 40Z M24 30 C19 28 18 24 19 21 C23 22 24 26 24 30Z" fill={FILL} strokeWidth={0.7} />
      <Flower x={14} y={18} r={3.4} />
      <Flower x={37} y={16} r={3.4} />
      <Flower x={25} y={8} r={3.6} />
      <path d="M21 54 L29 54 L29 58 C35 63 37 70 37 78 L37 93 C37 96 35 97 32 97 L18 97 C15 97 13 96 13 93 L13 78 C13 70 15 63 21 58Z" fill={FILL} />
      <path d="M16 78 C21 81 29 81 34 78" strokeWidth={0.7} />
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
      <circle cx="14" cy="26" r="1.5" strokeWidth={0.7} />
      <circle cx="21" cy="29" r="1.1" strokeWidth={0.7} />
      <circle cx="25" cy="23" r="1.5" strokeWidth={0.7} />
      <path d="M26 8 L26 3 M31 10 L34 6 M21 9 L19 5" strokeWidth={0.8} />
    </Svg>
  );
}

/** Takje met blaadjes, bijvoorbeeld naast een titel. Past in 70 × 50. */
export function DoodleSprig({ className, style }: ArtProps) {
  const leaves: [number, number, number, number][] = [
    [18, 40, -150, 1],
    [26, 34, 40, 1],
    [34, 30, -150, 1],
    [42, 24, 40, 1],
    [50, 20, -150, 1],
    [58, 14, 40, 0.9],
  ];
  return (
    <Svg viewBox="0 0 70 50" className={className} style={style}>
      <path d="M6 46 C22 40 44 28 62 10" />
      {leaves.map(([x, y, r, k], i) => (
        <path key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`} d="M0 0 C4 -6 12 -6 16 -2 C12 3 4 4 0 0Z" fill={FILL} strokeWidth={0.8} />
      ))}
    </Svg>
  );
}

/** Lichtsnoer met lampjes. Past in 240 × 44. */
export function DoodleLights({ className, style }: ArtProps) {
  const xs = [20, 52, 84, 116, 148, 180, 212];
  const y = (x: number) => 8 + 16 * Math.pow(Math.sin((Math.PI * x) / 240), 1.4) * 0.9;
  return (
    <Svg viewBox="0 0 240 44" className={className} style={style} sw={1}>
      <path d={`M2 6 C60 ${y(60) + 10} 180 ${y(180) + 10} 238 6`} />
      {xs.map((x, i) => (
        <g key={x} transform={`translate(${x} ${y(x) + (i % 2 ? 4 : 2)})`}>
          <path d="M0 0 L0 4" />
          <path d="M-2.4 6 C-4 10 -2 13 0 13 C2 13 4 10 2.4 6Z" fill={FILL} />
        </g>
      ))}
    </Svg>
  );
}

/** Gedekte feesttafel met lichtjes, bomen en stoelen. Past in 240 × 120. */
export function DoodleTable({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 240 120" className={className} style={style}>
      <path d="M12 12 C70 28 170 28 228 12" />
      {[40, 70, 100, 130, 160, 190].map((x, i) => (
        <path key={x} transform={`translate(${x} ${i % 2 ? 22 : 20})`} d="M0 0 L0 4 M-2 6 C-3 9 -1 11 0 11 C1 11 3 9 2 6Z" strokeWidth={0.9} />
      ))}
      {/* bomen in potten */}
      {[22, 218].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 96 L0 62" />
          <path d="M0 78 C-10 76 -14 68 -12 62 M0 70 C10 68 14 60 12 54 M0 62 C-8 58 -10 50 -6 46 M0 62 C6 56 8 48 4 44" strokeWidth={0.8} />
          {[[-12, 62], [12, 54], [-6, 46], [4, 44], [0, 56]].map(([lx, ly], i) => (
            <ellipse key={i} cx={lx} cy={ly} rx="5" ry="3.4" fill={FILL} strokeWidth={0.7} />
          ))}
          <path d="M-9 96 L9 96 L7 112 L-7 112Z" fill={FILL} />
        </g>
      ))}
      {/* tafel met kleed */}
      <path d="M62 66 L178 66 L186 104 C176 108 170 102 160 106 C150 110 140 104 130 108 C120 104 110 110 100 106 C90 102 80 108 70 104 C66 104 64 104 54 104Z" fill={FILL} />
      <path d="M62 66 C90 72 150 72 178 66" strokeWidth={0.7} />
      {/* op tafel */}
      <path d="M84 62 L84 52 M80 52 L88 52 M80 52 C80 58 88 58 88 52 M120 62 L120 50 M116 50 L124 50 M116 50 C116 57 124 57 124 50 M150 62 L150 52 M146 52 L154 52 M146 52 C146 58 154 58 154 52" strokeWidth={0.8} />
      <path d="M100 66 C98 56 104 50 108 50 C112 50 112 58 110 66 M132 66 C130 56 136 50 140 50 C144 50 144 58 142 66" fill={FILL} strokeWidth={0.8} />
      {/* stoelen */}
      <path d="M46 70 L46 50 L58 50 L58 70 M42 70 L60 70 L62 82 M44 70 L44 104 M60 82 L60 104" strokeWidth={0.9} />
      <path d="M194 70 L194 50 L182 50 L182 70 M198 70 L180 70 L178 82 M196 70 L196 104 M180 82 L180 104" strokeWidth={0.9} />
    </Svg>
  );
}

/** Dansend bruidspaar. Past in 200 × 160. */
export function DoodleCouple({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 200 160" className={className} style={style} sw={1.1}>
      {/* bruid: jurk met gegolfde zoom en een opgeheven arm */}
      <path d="M138 62 C134 78 118 96 104 118 C108 122 112 118 118 122 C124 118 130 124 136 120 C142 124 148 118 154 122 C160 118 166 124 172 120 C176 118 178 120 182 118 C170 100 154 82 148 62Z" fill={FILL} />
      <path d="M110 121 C113 124 117 122 120 124 M128 122 C132 125 136 123 140 125 M146 122 C150 125 154 123 158 124 M165 121 C168 123 172 122 176 122" strokeWidth={0.6} />
      <path d="M138 60 C136 54 136 50 138 46 L148 46 C150 50 150 56 148 60Z" fill={FILL} />
      <path d="M138 62 L148 62" strokeWidth={0.8} />
      <circle cx="143" cy="37" r="7" fill={FILL} />
      <path d="M136 35 C137 26 150 25 151 34 C148 31 141 31 136 35Z" fill="currentColor" strokeWidth={0.5} />
      <circle cx="151" cy="28" r="4.6" fill="currentColor" strokeWidth={0.5} />
      <path d="M141 40 C143 42 145 42 147 40" strokeWidth={0.8} />
      <path d="M138 48 C130 42 122 34 114 26 L116 22 C124 30 134 38 141 44Z" fill={FILL} />
      <path d="M148 49 C158 52 166 58 172 66 L170 70 C162 64 154 58 146 56Z" fill={FILL} />
      <path d="M128 121 L126 148 M154 122 L160 146" />
      <path d="M126 148 L118 150 L124 152 Z M160 146 L168 148 L162 150Z" fill="currentColor" strokeWidth={0.6} />
      {/* bruidegom: pak met revers en stropdas */}
      <circle cx="55" cy="32" r="7" fill={FILL} />
      <path d="M48 30 C48 22 60 20 63 28 C58 25 52 26 48 30Z" fill="currentColor" strokeWidth={0.5} />
      <path d="M52 36 C54 38 57 38 59 36" strokeWidth={0.8} />
      <path d="M52 40 L58 40 L58 45 L52 45Z" fill={FILL} />
      <path d="M44 48 C44 45 50 44 55 44 C60 44 66 45 66 48 L70 96 L40 96Z" fill={FILL} />
      <path d="M55 44 L55 94 M48 46 L55 62 L62 46 M55 48 L53 52 L55 70 L57 52Z" strokeWidth={0.8} />
      <path d="M66 48 C78 42 94 34 112 24 L114 28 C98 38 82 48 68 56Z" fill={FILL} />
      <path d="M44 50 C40 62 38 74 40 86 L45 86 C45 76 47 66 50 56Z" fill={FILL} />
      <path d="M45 96 L43 150 L52 150 L56 108 L60 150 L69 150 L67 96Z" fill={FILL} />
      <path d="M48 100 L47 146 M64 100 L65 146" strokeWidth={0.6} />
      <path d="M43 150 L33 152 L34 155 L52 155 Z M60 150 L70 152 L72 155 L56 155Z" fill="currentColor" strokeWidth={0.6} />
      <circle cx="113" cy="25" r="3" fill={FILL} />
      <path d="M100 12 L100 6 M107 14 L111 9 M93 14 L90 9" strokeWidth={0.8} />
    </Svg>
  );
}
