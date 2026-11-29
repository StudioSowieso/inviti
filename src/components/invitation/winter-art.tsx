import type { CSSProperties, ReactNode } from "react";

/**
 * Tekeningen voor het thema "winter": een dichte dennentak, een dennenappel en een dun getekend takje.
 * Alles gebruikt currentColor; de dennenappel vult zijn schubben met --inv-fill, zodat overlappende
 * delen elkaar afdekken. De naalden worden één keer berekend (geen Math.random, dus altijd dezelfde tak).
 */

type ArtProps = { className?: string; style?: CSSProperties };
type P = [number, number];

const FILL = "var(--inv-fill, var(--inv-background))";
const f = (n: number) => n.toFixed(1);

function bez(a: P, b: P, c: P, t: number): P {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
}
function dir(a: P, b: P, c: P, t: number) {
  const u = 1 - t;
  return Math.atan2(2 * u * (b[1] - a[1]) + 2 * t * (c[1] - b[1]), 2 * u * (b[0] - a[0]) + 2 * t * (c[0] - b[0]));
}

/** Naalden langs een gebogen steel: twee lagen (links en rechts van de steel), zodat ze een andere tint kunnen krijgen. */
function needles(a: P, b: P, c: P, count: number, len: number, spread: number, from = 0.06): [string, string] {
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i < count; i++) {
    const t = from + ((1 - from) * i) / (count - 1);
    const [x, y] = bez(a, b, c, t);
    const ang = dir(a, b, c, t);
    const l = len * (1 - 0.5 * t) * (0.88 + 0.24 * (((i * 37) % 10) / 10));
    for (const s of [-1, 1]) {
      const th = ang + s * spread * (1 - 0.2 * t);
      const seg = `M${f(x)} ${f(y)}L${f(x + Math.cos(th) * l)} ${f(y + Math.sin(th) * l)}`;
      (s < 0 ? left : right).push(seg);
    }
  }
  return [left.join(""), right.join("")];
}

type Twig = { stem: string; a: string; b: string };

/** Een steel met naalden; zijtakjes zijn kortere steeltjes met eigen naalden. */
function twig(a: P, b: P, c: P, count: number, len: number, spread: number): Twig {
  const [l, r] = needles(a, b, c, count, len, spread);
  return { stem: `M${f(a[0])} ${f(a[1])}Q${f(b[0])} ${f(b[1])} ${f(c[0])} ${f(c[1])}`, a: l, b: r };
}

function buildBranch(): Twig[] {
  const out: Twig[] = [];
  const A: P = [198, 44];
  const B: P = [110, 38];
  const C: P = [8, 92];
  out.push(twig(A, B, C, 46, 15, 0.8));
  // zijtakken: afwisselend onder en boven de hoofdsteel
  const sides: [number, number, number][] = [
    [0.1, 1, 46],
    [0.2, -1, 30],
    [0.3, 1, 44],
    [0.4, -1, 28],
    [0.5, 1, 40],
    [0.6, -1, 24],
    [0.7, 1, 32],
    [0.8, -1, 18],
    [0.88, 1, 20],
  ];
  for (const [t, s, l] of sides) {
    const p = bez(A, B, C, t);
    const ang = dir(A, B, C, t) + s * 0.75;
    const end: P = [p[0] + Math.cos(ang) * l, p[1] + Math.sin(ang) * l];
    const mid: P = [p[0] + Math.cos(ang - s * 0.25) * l * 0.55, p[1] + Math.sin(ang - s * 0.25) * l * 0.55];
    out.push(twig(p, mid, end, Math.round(l / 2.1), 11, 0.85));
  }
  return out;
}

const BRANCH = buildBranch();

/** Dichte dennentak die van rechtsboven naar linksonder hangt. Past in 200 × 115. */
export function FirBranch({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 200 115" aria-hidden="true" focusable="false" className={className} style={style} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {BRANCH.map((t, i) => (
        <g key={i}>
          <path d={t.stem} strokeWidth={i === 0 ? 1.4 : 1} />
          <path d={t.a} strokeWidth={1.3} strokeOpacity={0.95} />
          <path d={t.b} strokeWidth={1.25} strokeOpacity={0.6} />
        </g>
      ))}
    </svg>
  );
}

function buildCone() {
  const rows: ReactNode[] = [];
  const top = 12;
  const rowH = 5.6;
  const n = 14;
  for (let r = 0; r < n; r++) {
    const y = top + r * rowH;
    const half = 4 + 19 * Math.pow(Math.sin((Math.PI * (r + 1.2)) / (n + 3)), 0.75);
    const k = Math.max(2, Math.round(half / 3.6));
    const sw = (half * 2) / k;
    const off = r % 2 ? sw / 2 : 0;
    const count = r % 2 ? k - 1 : k;
    for (let j = 0; j < count; j++) {
      const x = 30 - half + off + j * sw;
      const h = rowH * 2.1;
      rows.push(
        <path
          key={`${r}-${j}`}
          d={`M${f(x)} ${f(y)}C${f(x - 0.8)} ${f(y + h * 0.55)} ${f(x + sw * 0.3)} ${f(y + h * 0.9)} ${f(x + sw / 2)} ${f(y + h)}C${f(x + sw * 0.7)} ${f(y + h * 0.9)} ${f(x + sw + 0.8)} ${f(y + h * 0.55)} ${f(x + sw)} ${f(y)}Z`}
          fill={FILL}
          strokeWidth={0.8}
        />,
      );
    }
  }
  return rows;
}

const CONE = buildCone();

/** Dennenappel met overlappende schubben en een kort steeltje. Past in 60 × 100. */
export function PineCone({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 60 100" aria-hidden="true" focusable="false" className={className} style={style} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M30 14 C30 8 31 4 33 1" strokeWidth={1.1} />
      <path d="M33 4 C38 2 42 3 45 6 M32 6 C27 3 23 4 20 7" strokeWidth={0.8} />
      {CONE}
    </svg>
  );
}

function buildSprig() {
  const a: P = [4, 30];
  const b: P = [60, 18];
  const c: P = [116, 22];
  const [l, r] = needles(a, b, c, 26, 13, 0.6, 0.04);
  return { stem: `M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`, l, r };
}
const SPRIG = buildSprig();

/** Dun getekend takje met lange fijne naalden, voor tussen de teksten. Past in 120 × 40. */
export function PineSprig({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 120 40" aria-hidden="true" focusable="false" className={className} style={style} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d={SPRIG.stem} strokeWidth={0.9} />
      <path d={SPRIG.l} strokeWidth={0.6} />
      <path d={SPRIG.r} strokeWidth={0.6} />
    </svg>
  );
}
