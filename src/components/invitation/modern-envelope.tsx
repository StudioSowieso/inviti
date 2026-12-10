"use client";

import type { CSSProperties } from "react";
import { PAPER_NOISE } from "./nature";
import { monogram } from "@/lib/invitation/format";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { OpenButton } from "./open-button";
import { AddressEyebrow, joinNames, useAddress } from "./address";

/**
 * Envelop voor het thema "modern": één grote envelop over het hele scherm. De klep klapt omhoog open
 * en daarna schuift de hele envelop omlaag weg, zodat de uitnodiging eronder zichtbaar wordt.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)", fontWeight: 400 } satisfies CSSProperties;
const script = { fontFamily: "var(--inv-script)", fontWeight: 500 } satisfies CSSProperties;

const FLAP = 56; // hoogte van de klep in % van het scherm
const EASE = "cubic-bezier(.6,0,.2,1)";

export function ModernEnvelope({
  config,
  opening,
  onOpen,
}: {
  config: InvitationConfig;
  opening: boolean;
  onOpen: () => void;
}) {
  const short = monogram(config.partner1, config.partner2, "&");
  const to = useAddress(config);
  const names = joinNames(to).toUpperCase();
  const base = col("envelope");
  const ink = col("envelopeCard");
  const hair = `color-mix(in srgb, ${ink} 28%, transparent)`;

  return (
    <div
      className="absolute inset-0 z-30 overflow-hidden"
      style={{ perspective: "1600px", pointerEvents: opening ? "none" : "auto" }}
    >
      <div
        className="absolute inset-0"
        style={{
          transform: opening ? "translateY(165%)" : "none",
          transition: `transform 720ms ${EASE} ${opening ? "480ms" : "0ms"}`,
        }}
      >
        {/* Achterkant van de envelop */}
        <div className="absolute inset-0" style={{ background: `color-mix(in srgb, ${base} 82%, black)` }} />

        {/* Voorkant: zijkleppen en onderklep, als losse vellen papier die over elkaar liggen */}
        {[
          { clip: `polygon(0 0, 50% ${FLAP - 2}%, 0 100%)`, bg: `linear-gradient(100deg, color-mix(in srgb, ${base} 90%, white), color-mix(in srgb, ${base} 78%, black))` },
          { clip: `polygon(100% 0, 50% ${FLAP - 2}%, 100% 100%)`, bg: `linear-gradient(260deg, color-mix(in srgb, ${base} 90%, white), color-mix(in srgb, ${base} 74%, black))` },
          { clip: `polygon(0 100%, 50% ${FLAP - 2}%, 100% 100%)`, bg: `linear-gradient(0deg, color-mix(in srgb, ${base} 92%, black), color-mix(in srgb, ${base} 96%, white) 85%)` },
        ].map((f, i) => (
          <div key={i} className="absolute inset-0" style={{ filter: "drop-shadow(0 0 7px rgb(0 0 0 / .4))" }}>
            <div className="absolute inset-0" style={{ clipPath: f.clip, background: f.bg }} />
            <div className="absolute inset-0" style={{ clipPath: f.clip, backgroundImage: PAPER_NOISE, opacity: 0.55, mixBlendMode: "overlay" }} />
          </div>
        ))}

        {/* Namen en knop op de voorkant */}
        <div
          className="pointer-events-none absolute inset-x-0 z-[2] flex flex-col items-center px-6 text-center"
          style={{ top: `${FLAP + 11}%`, opacity: opening ? 0 : 1, transition: "opacity 300ms ease" }}
        >
          {to.personal && <AddressEyebrow className="mb-2">{to.eyebrow}</AddressEyebrow>}
          <p className="text-[1.5rem] leading-tight tracking-[0.08em]" style={{ ...heading, color: ink }}>
            {names}
          </p>
          <OpenButton className="mt-6" background={ink} color={base} />
        </div>

        {/* Klep */}
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: `${FLAP}%`,
            transformStyle: "preserve-3d",
            transformOrigin: "top",
            transform: opening ? "rotateX(180deg)" : "rotateX(0deg)",
            zIndex: opening ? 1 : 3,
            transition: `transform 700ms ${EASE}, z-index 0s linear ${opening ? "300ms" : "0ms"}`,
          }}
        >
          {/* buitenkant van de klep */}
          <div
            className="absolute inset-0"
            style={{
              backfaceVisibility: "hidden",
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              background: `linear-gradient(180deg, color-mix(in srgb, ${base} 88%, white), color-mix(in srgb, ${base} 96%, black))`,
            }}
          />
          <div
            className="absolute inset-0"
            style={{ backfaceVisibility: "hidden", clipPath: "polygon(0 0, 100% 0, 50% 100%)", backgroundImage: PAPER_NOISE, opacity: 0.55, mixBlendMode: "overlay" }}
          />
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            fill="none"
            style={{ stroke: hair, backfaceVisibility: "hidden" }}
          >
            <path d="M0 0 L50 100 L100 0" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          <p
            className="absolute inset-x-0 text-center text-[2.2rem] leading-none"
            style={{ top: "14%", color: ink, backfaceVisibility: "hidden", ...script }}
          >
            Wij gaan trouwen
          </p>
          <span
            className="absolute left-1/2 grid size-[6.6rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[2.3rem] leading-none tracking-[0.04em]"
            style={{
              top: "calc(100% - 1.8rem)",
              backgroundColor: ink,
              backgroundImage: `radial-gradient(circle at 34% 28%, color-mix(in srgb, ${ink} 70%, white) 0, ${ink} 46%, color-mix(in srgb, ${ink} 82%, black) 100%)`,
              color: base,
              backfaceVisibility: "hidden",
              boxShadow: `inset 0 0 0 5px ${ink}, inset 0 0 0 6px color-mix(in srgb, ${base} 35%, transparent), 0 0 0 3px ${base}, 0 0 0 4px ${hair}, 0 14px 24px -8px rgb(0 0 0 / .65)`,
              ...heading,
            }}
          >
            {short}
          </span>

          {/* binnenkant van de klep */}
          <div
            className="absolute inset-0"
            style={{
              transform: "rotateX(180deg)",
              backfaceVisibility: "hidden",
              // na het omklappen staat de punt van de klep omhoog, met de breedte aan de scharnierrand
              clipPath: "polygon(0 100%, 100% 100%, 50% 0)",
              background: `linear-gradient(0deg, color-mix(in srgb, ${ink} 88%, black), ${ink})`,
            }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onOpen}
        aria-label="Open de uitnodiging"
        className="absolute inset-0 z-[5] cursor-pointer"
        tabIndex={opening ? -1 : 0}
      />
    </div>
  );
}
