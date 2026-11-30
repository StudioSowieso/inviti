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

/** Dansend bruidspaar, nagetekend naar een pen-en-inktillustratie. Past in 200 × 176. */
export function DoodleCouple({ className, style }: ArtProps) {
  const solid = { fill: "currentColor", strokeWidth: 0.5 } as const;
  return (
    <Svg viewBox="0 0 200 176" className={className} style={style} sw={1}>
      {/* ===== bruid ===== */}
      {/* jurk: strak lijfje, wijd uitlopende rok met gerimpelde zoom */}
      <path d="M109 68 C106 76 108 84 112 88 C108 102 98 124 94 142 C100 146 108 145 114 145 C122 148 130 146 138 142 C150 141 162 132 172 124 C178 121 182 118 186 115 C170 110 150 98 134 92 C128 90 124 87 123 84 C126 78 127 70 125 64 C120 68 112 68 109 68Z" fill={FILL} />
      <path d="M99 142 C103 146 107 143 111 146 M120 147 C124 149 129 146 133 145 M141 141 C145 143 150 139 154 139 M160 132 C164 134 168 129 172 127 M176 122 C180 123 183 120 186 116" strokeWidth={0.6} />
      <path d="M112 88 C120 90 126 92 134 94 M112 100 C122 102 134 106 144 110 M106 116 C118 118 134 122 150 124" strokeWidth={0.45} />
      <path d="M111 66 C114 72 122 72 125 65" strokeWidth={0.8} />
      {/* hoofd met opgestoken haar */}
      <path d="M116 56 L116 66 L124 66 L123 56Z" fill={FILL} />
      <path d="M110 46 C110 38 116 34 122 36 C127 38 128 45 126 50 C125 56 121 58 117 57 C112 56 110 51 110 46Z" fill={FILL} />
      <path d="M126 46 L129 48 L126 50" strokeWidth={0.7} />
      <path d="M109 48 C108 38 114 32 123 35 C127 37 128 41 126 43 C122 38 115 38 112 45Z" {...solid} />
      <circle cx="107" cy="50" r="6" {...solid} />
      <path d="M104 55 C102 58 103 62 106 63" strokeWidth={1} />
      {/* opgeheven arm */}
      <path d="M121 66 C125 56 128 46 126 38 C123 32 116 27 109 23 L112 18 C121 22 130 28 135 37 C137 47 134 58 127 68Z" fill={FILL} />
      <path d="M108 21 C109 17 113 15 117 17 L116 21 C114 23 112 24 110 24Z" fill={FILL} strokeWidth={0.7} />
      {/* andere arm naar beneden */}
      <path d="M110 68 C105 80 98 92 93 98 L89 100 L87 105 C93 105 99 101 105 95 C109 87 113 79 115 72Z" fill={FILL} />
      <path d="M89 100 L84 103 M88 103 L84 107 M89 105 L86 109" strokeWidth={0.7} />
      {/* benen en hakken */}
      <path d="M105 146 L103 163 M124 144 L126 161" />
      <path d="M99 163 L107 163 L108 167 L103 169 L101 173 L99 173 L100 167Z" {...solid} />
      <path d="M122 161 L130 161 L131 166 L126 168 L124 172 L122 172 L122 166Z" {...solid} />

      {/* ===== bruidegom ===== */}
      {/* linkerarm (naar beneden) */}
      <path d="M36 47 C28 62 22 78 19 92 L25 94 C28 82 34 66 42 52Z" fill={FILL} />
      <path d="M19 92 L25 94" strokeWidth={1.4} />
      <path d="M15 96 C11 99 11 103 14 106 C17 107 20 104 22 98Z" fill={FILL} />
      {/* broek */}
      <path d="M34 91 L71 91 C69 110 67 135 65 153 L53 153 C52 135 51 118 50 104 C49 120 46 138 42 150 L31 148 C33 130 33 110 34 91Z" fill={FILL} />
      <path d="M42 96 L40 146 M62 96 L60 150" strokeWidth={0.5} />
      <path d="M31 148 L44 150 L46 156 C38 161 30 159 27 154Z M53 153 L66 154 C71 156 73 160 68 162 L54 161Z" {...solid} />
      {/* jasje met revers, overhemd en stropdas */}
      <path d="M44 38 L51 62 L58 38 L62 42 C69 58 71 76 72 93 L30 93 C28 74 31 56 38 44Z" fill={FILL} />
      <path d="M44 38 L51 64 L58 38" strokeWidth={0.9} />
      <path d="M40 44 L47 66 M62 42 L55 66" strokeWidth={0.7} />
      <path d="M36 79 L44 79 L44 82 L36 82Z" strokeWidth={0.6} />
      <path d="M45 62 L51 66 L57 62 L58 93 L44 93Z" fill={FILL} strokeWidth={0.7} />
      <path d="M43 84 L59 84 M49 82.5 L53 82.5 L53 85.5 L49 85.5Z" strokeWidth={0.8} />
      <path d="M49 40 L53 40 L54 50 L52 84 L50 50Z" {...solid} />
      {/* hoofd met kuif */}
      <path d="M45 34 L45 42 L53 42 L52 34Z" fill={FILL} />
      <path d="M39 29 C39 21 44 18 50 19 C56 20 58 26 57 31 C56 36 52 38 47 37 C42 36 39 33 39 29Z" fill={FILL} />
      <path d="M57 28 L60 30 L57 32" strokeWidth={0.7} />
      <path d="M38 28 C36 18 44 11 53 13 C60 14 61 21 59 25 C56 20 50 20 46 22 C43 23 41 26 40 30Z" {...solid} />
      <path d="M41 14 C40 10 44 8 46 11 C46 12 44 13 41 14Z" {...solid} />
      {/* opgeheven arm met manchet en hand */}
      <path d="M58 41 L88 22 L92 28 L62 51Z" fill={FILL} />
      <path d="M88 22 L92 28" strokeWidth={1.4} />
      <path d="M91 21 C93 15 99 11 104 12 L105 16 C101 18 98 22 94 26Z" fill={FILL} strokeWidth={0.8} />
      <path d="M100 12 L102 8 M104 13 L108 10" strokeWidth={0.7} />
      <path d="M96 8 L96 3 M103 6 L106 2 M90 10 L87 5" strokeWidth={0.7} />
    </Svg>
  );
}

/** Eén hand met wijsvinger en duim rond een ring; de pols zit links. Lokale maat ongeveer 150 × 120. */
function RingHand({ stone }: { stone?: boolean }) {
  return (
    <g fill={FILL}>
      {/* gekrulde vingers, achter de hand */}
      <path d="M86 70 C98 66 106 74 102 86 C99 95 88 96 82 88Z" />
      <path d="M78 84 C90 82 96 92 90 102 C85 109 74 108 70 100Z" />
      {/* handpalm */}
      <path d="M28 60 C46 54 66 50 86 60 C98 72 100 92 86 102 C74 112 54 114 36 112Z" />
      {/* duim */}
      <path d="M58 100 C80 96 102 82 118 66 C126 59 136 64 130 73 C116 92 92 110 64 116Z" />
      {/* wijsvinger */}
      <path d="M64 56 C86 42 110 30 132 29 C142 29 144 40 134 44 C116 50 98 62 84 74Z" />
      <path d="M92 52 C100 56 104 62 104 70" strokeWidth={1.2} />
      <circle cx="137" cy="52" r="10" fill="none" />
      {stone && <path d="M137 41 L133 34 L137 28 L141 34Z" strokeWidth={1.3} />}
    </g>
  );
}

/** Twee handen die een ring vasthouden, groot en eenvoudig. Linkerhand met zwarte mouw. Past in 220 × 160. */
export function DoodleHands({ className, style }: ArtProps) {
  return (
    <Svg viewBox="0 0 220 160" className={className} style={style} sw={1.9}>
      <path d="M-4 66 L30 56 L40 112 L-4 132Z" fill="currentColor" strokeWidth={1} />
      <g transform="translate(-14 8)">
        <RingHand />
      </g>
      <g transform="translate(152 174) rotate(-108) scale(0.8)">
        <path d="M30 62 L-70 46 M36 112 L-70 122" />
        <RingHand stone />
      </g>
    </Svg>
  );
}

/** Twee coupes die klinken. Past in 200 × 130. */
export function DoodleToast({ className, style }: ArtProps) {
  const glass = (
    <g>
      <path d="M0 0 L62 0 C62 32 42 48 31 48 C20 48 0 32 0 0Z" fill={FILL} />
      <path d="M5 13 C20 17 42 9 57 13" strokeWidth={1.3} />
      <path d="M31 48 L31 96 M12 104 C20 94 42 94 50 104Z" />
    </g>
  );
  return (
    <Svg viewBox="0 0 200 130" className={className} style={style} sw={2}>
      <g transform="translate(26 14) rotate(16 31 48)">{glass}</g>
      <g transform="translate(112 14) rotate(-16 31 48)">{glass}</g>
      <path d="M100 2 L100 -4 M90 6 L84 2 M110 6 L116 2" strokeWidth={1.6} />
    </Svg>
  );
}
