"use client";

import { useId, type CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { OpenButton } from "./open-button";
import { AddressEyebrow, joinNames, useAddress } from "./address";

/**
 * Doorkijk voor het thema "lago": een getekend uitzicht over een Italiaans meer. Na een tik trekken er kringen
 * door het water en groeit vanuit het midden een rond venster waarin de uitnodiging verschijnt.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;

/** Het groen van het thema, verdund met de crèmekleur. */
const mix = (pct: number) => `color-mix(in srgb, ${col("footerBackground")} ${pct}%, ${col("background")})`;

/** Middelpunt van de rimpel, in de viewBox van 100 x 200. */
const CX = 50;
const CY = 142;

/** Korte streepjes die de glinstering op het water vormen: [x, y, lengte]. */
const GLINTS: [number, number, number][] = [
  [12, 122, 12], [66, 120, 18], [34, 127, 9], [80, 133, 11], [6, 139, 15], [26, 150, 8], [70, 154, 17],
  [10, 164, 10], [44, 168, 14], [82, 172, 9], [22, 181, 18], [62, 186, 12],
];

function Cypress({ x, y, h }: { x: number; y: number; h: number }) {
  const w = h * 0.13;
  return <path d={`M${x} ${y - h}C${x + w} ${y - h * 0.7} ${x + w * 1.2} ${y - h * 0.15} ${x} ${y}C${x - w * 1.2} ${y - h * 0.15} ${x - w} ${y - h * 0.7} ${x} ${y - h}Z`} style={{ fill: mix(100) }} />;
}

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

export function LagoReveal({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const mask = `lago-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const fade: CSSProperties = { opacity: opening ? 0 : 1, transition: "opacity 350ms ease" };
  const grow = (delay: number): CSSProperties => ({
    transform: opening ? "scale(180)" : "scale(0)",
    transition: `transform 1500ms cubic-bezier(.65,0,.6,1) ${opening ? delay : 0}ms`,
  });

  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ pointerEvents: opening ? "none" : "auto" }}>
      <svg aria-hidden="true" viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          <mask id={mask} maskUnits="userSpaceOnUse" x="-100" y="-100" width="300" height="400">
            <rect x="-100" y="-100" width="300" height="400" fill="#fff" />
            <g transform={`translate(${CX} ${CY})`}>
              <circle r="1" fill="#000" style={grow(250)} />
            </g>
          </mask>
        </defs>

        <g mask={`url(#${mask})`}>
          {/* lucht en zon */}
          <rect x="-100" y="-100" width="300" height="400" style={{ fill: col("background") }} />
          <circle cx="72" cy="86" r="8" style={{ fill: "#e6cf9a" }} />
          {/* bergen, van ver naar dichtbij */}
          <path d="M-5 113V92L14 80L29 94L48 76L70 98L86 87L105 100V113Z" style={{ fill: mix(22) }} />
          <path d="M-5 113V100L10 93L30 106L45 112H60L78 97L92 105L105 96V113Z" style={{ fill: mix(40) }} />
          {/* water */}
          <rect x="-100" y="112" width="300" height="190" style={{ fill: mix(16) }} />
          <rect x="-100" y="112" width="300" height="0.5" style={{ fill: mix(50) }} />
          <g fill="none" strokeWidth="0.55" strokeLinecap="round" style={{ stroke: col("surface") }}>
            {GLINTS.map(([x, y, w]) => (
              <path key={`${x}-${y}`} d={`M${x} ${y}h${w}`} />
            ))}
          </g>
          {/* oever met cipressen */}
          <path d="M-5 120V110C6 108 18 110 30 113C18 116 6 119 -5 120Z" style={{ fill: mix(74) }} />
          <Cypress x={8} y={112} h={23} />
          <Cypress x={13.5} y={113} h={16} />
          <Cypress x={19} y={113.5} h={11} />
          {/* bootje */}
          <g style={{ fill: mix(100) }}>
            <path d="M62 135H80C78 138.5 75 139.5 71 139.5C67 139.5 64 138.5 62 135Z" />
            <path d="M71 134V120L78 133Z" style={{ fill: col("surface") }} />
            <path d="M71 120V135" fill="none" strokeWidth="0.5" style={{ stroke: mix(100) }} />
          </g>
        </g>

        {/* kringen in het water, lopen voor de rand van het venster uit */}
        <g transform={`translate(${CX} ${CY})`} fill="none">
          {[0, 130, 260].map((delay, i) => (
            <circle
              key={delay}
              r="1"
              vectorEffect="non-scaling-stroke"
              style={{ ...grow(delay), stroke: mix(70 - i * 18), strokeWidth: 1.5, opacity: opening ? 1 : 0 }}
            />
          ))}
        </g>
      </svg>

      <div className="pointer-events-none absolute inset-x-0 top-[9%] z-[4] px-8 text-center" style={{ ...fade, color: col("text") }}>
        <AddressEyebrow>{to.eyebrow}</AddressEyebrow>
        <p className="mt-3 text-[2.3rem] leading-[1.1] text-balance uppercase [overflow-wrap:anywhere]" style={heading}>
          {joinNames(to)}
        </p>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-[8%] z-[4] flex justify-center" style={fade}>
        <OpenButton opening={opening} label="Klik om te openen" background={col("footerBackground")} color={col("footerText")} />
      </div>
      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
