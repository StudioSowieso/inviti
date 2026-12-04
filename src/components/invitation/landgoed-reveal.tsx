"use client";

import type { CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { monogram } from "@/lib/invitation/format";
import { OpenButton } from "./open-button";
import { AddressEyebrow, joinNames, useAddress } from "./address";

/**
 * Doorkijk voor het thema "landgoed": een tuinpoort in een haag met witte bloemen. Door de spijlen zie je de
 * uitnodiging al. Bij het openen verdwijnt het hartslot, zwaaien de poortdeuren open en loop je rustig door de boog
 * naar binnen. Het tafereel is 100 x 200 en dekt altijd het hele scherm.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;

const HEART = "M50 86C10 56 2 34 12 18C22 4 42 6 50 24C58 6 78 4 88 18C98 34 90 56 50 86Z";
const LEAF = "M0 0C3 -5.5 11 -6 17 0C11 6 3 5.5 0 0Z";

// De boogopening: van x 12 tot 88, boog vanaf y 90 (straal 38), onderkant op y 168.
const OPENING = "M12 168V90A38 38 0 0 1 88 90V168Z";
const WALL = `M-60 -60H160V260H-60Z ${OPENING}`;

/** Afstand tot de opening; negatief betekent erbinnen. */
function outside(x: number, y: number) {
  if (y < 90) return Math.hypot(x - 50, y - 90) - 38;
  return Math.max(Math.abs(x - 50) - 38, y - 168);
}

const rnd = (n: number) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

const LEAVES = Array.from({ length: 330 }, (_, i) => ({
  x: -8 + rnd(i + 1) * 116,
  y: -6 + rnd(i + 901) * 212,
  r: Math.round(rnd(i + 1801) * 360),
  s: 0.32 + rnd(i + 2701) * 0.24,
  tint: i % 4,
})).filter((l) => outside(l.x, l.y) > 7.5);

const TINTS = [
  `color-mix(in srgb, ${col("background")} 93%, black)`,
  `color-mix(in srgb, ${col("background")} 94%, white)`,
  `color-mix(in srgb, ${col("background")} 89%, white)`,
  `color-mix(in srgb, ${col("background")} 88%, black)`,
];

/** Een paar kleine bloemen langs de boog. */
const FLOWERS: [number, number, number][] = [
  [9, 99, 1.9], [13, 72, 2.3], [29, 51, 2.5], [74, 54, 2.2], [90, 81, 2], [91, 168, 2.3], [9, 170, 1.9],
];

function Flower({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${(x * 7) % 72})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cy={-r * 0.62} rx={r * 0.52} ry={r * 0.66} transform={`rotate(${a})`} style={{ fill: col("surface") }} />
      ))}
      <circle r={r * 0.32} fill="#d9b25f" />
    </g>
  );
}

const LAYER = "absolute inset-0 h-full w-full overflow-visible";

/** Eén poortdeur (de linker; de rechter is zijn spiegelbeeld). */
function GateHalf() {
  const top = (x: number) => 90 - Math.sqrt(Math.max(0, 38 * 38 - (x - 50) * (x - 50)));
  return (
    <g fill="none" strokeLinecap="round" style={{ stroke: col("accent") }}>
      <path d="M13 168V90A37 37 0 0 1 49.4 53V168Z" strokeWidth={0.9} />
      {[21, 30, 40].map((x) => (
        <g key={x}>
          <path d={`M${x} 167V${(top(x) + 4).toFixed(1)}`} strokeWidth={0.45} />
          <circle cx={x} cy={top(x) + 4} r={0.7} style={{ fill: col("accent") }} stroke="none" />
        </g>
      ))}
      <path d="M13 96H49.4M13 146H49.4" strokeWidth={0.55} />
      <path d="M49 119C41 108 29 110 30 118C31 124 39 123 38 118" strokeWidth={0.5} />
    </g>
  );
}

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

export function LandgoedReveal({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const swing = (angle: number, hinge: number): CSSProperties => ({
    transformOrigin: `${hinge}% 55%`,
    transform: opening ? `rotateY(${angle}deg)` : "rotateY(0deg)",
    transition: `transform 1300ms cubic-bezier(.45,0,.35,1) ${opening ? "150ms" : "0ms"}`,
  });
  const fade: CSSProperties = { opacity: opening ? 0 : 1, transition: "opacity 300ms ease" };

  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ containerType: "size", pointerEvents: opening ? "none" : "auto" }}>
      {/* door de boog naar binnen lopen */}
      <div
        className="absolute inset-0"
        style={{
          opacity: opening ? 0 : 1,
          transition: `opacity 850ms ease ${opening ? "900ms" : "0ms"}`,
        }}
      >
        <div
          className="absolute top-1/2 left-1/2"
          style={{
            width: "max(100cqw, 50cqh)",
            height: "max(200cqw, 100cqh)",
            perspective: "900px",
            transformOrigin: "50% 55%",
            transform: `translate(-50%, -50%) scale(${opening ? 1.35 : 1})`,
            transition: `transform 1250ms cubic-bezier(.45,0,.4,1) ${opening ? "500ms" : "0ms"}`,
          }}
        >
          {/* zacht waas achter de spijlen */}
          <svg aria-hidden="true" viewBox="0 0 100 200" className={LAYER}>
            <path d={OPENING} style={{ fill: col("surface"), opacity: opening ? 0 : 0.93, transition: `opacity 700ms ease ${opening ? "350ms" : "0ms"}` }} />
          </svg>

          <svg aria-hidden="true" viewBox="0 0 100 200" className={LAYER} style={swing(88, 13)}>
            <GateHalf />
          </svg>
          <svg aria-hidden="true" viewBox="0 0 100 200" className={LAYER} style={swing(-88, 87)}>
            <g transform="translate(100 0) scale(-1 1)">
              <GateHalf />
            </g>
          </svg>

          {/* haag, stenen boog en bloemen */}
          <svg aria-hidden="true" viewBox="0 0 100 200" className={LAYER}>
            <path d={WALL} fillRule="evenodd" style={{ fill: col("background") }} />
            {LEAVES.map((l, i) => (
              <path key={i} d={LEAF} transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.r}) scale(${l.s.toFixed(2)})`} style={{ fill: TINTS[l.tint] }} />
            ))}
            <path d="M12 168V90A38 38 0 0 1 88 90V168" fill="none" strokeWidth={1.8} style={{ stroke: col("surface") }} />
            <path d="M9.4 168V90A40.6 40.6 0 0 1 90.6 90V168" fill="none" strokeWidth={0.6} strokeLinecap="round" strokeDasharray="0.1 2.6" style={{ stroke: col("surface") }} />
            <path d="M9 168H91" strokeWidth={1.4} strokeLinecap="round" style={{ stroke: col("surface") }} />
            {FLOWERS.map(([x, y, r], i) => (
              <Flower key={i} x={x} y={y} r={r} />
            ))}
          </svg>

          {/* hartslot met de initialen */}
          <div
            aria-hidden="true"
            className="absolute left-1/2"
            style={{
              top: "59.5%",
              width: "19%",
              aspectRatio: "100 / 92",
              transform: `translate(-50%, -50%) scale(${opening ? 0.9 : 1})`,
              containerType: "inline-size",
              ...fade,
              transition: "opacity 300ms ease, transform 400ms ease",
            }}
          >
            <svg viewBox="0 0 100 92" className={LAYER} style={{ filter: "drop-shadow(0 4px 5px rgb(0 0 0 / .35))" }}>
              <path d={HEART} style={{ fill: col("surface") }} />
              <path d={HEART} fill="none" strokeWidth={3} strokeLinecap="round" strokeDasharray="0.1 6" transform="translate(7 6.4) scale(.86)" style={{ stroke: col("accent") }} />
            </svg>
            <span className="absolute inset-x-0 top-[24%] text-center leading-none whitespace-nowrap" style={{ ...heading, color: col("text"), fontSize: "24cqw" }}>
              {monogram(config.partner1, config.partner2, "&")}
            </span>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-[4%] z-[4] px-6 text-center" style={fade}>
        <div className="mx-auto max-w-[17rem] px-5 py-3" style={{ background: col("surface"), color: col("text"), borderRadius: "9rem 9rem 1rem 1rem", boxShadow: "0 12px 24px -12px rgb(0 0 0 / .5)" }}>
          <AddressEyebrow className="pt-2">{to.eyebrow}</AddressEyebrow>
          <p className="text-[1.9rem] leading-[1.15] text-balance [overflow-wrap:anywhere]" style={script}>
            {joinNames(to)}
          </p>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-[5%] z-[4] flex justify-center">
        <OpenButton opening={opening} label="Open de poort" background={col("surface")} color={col("text")} />
      </div>
      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
