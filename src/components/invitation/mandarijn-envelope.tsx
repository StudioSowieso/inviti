"use client";

import type { CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { OpenButton } from "./open-button";
import { fitScale, joinNames, useAddress } from "./address";
import { formatDateDots } from "@/lib/invitation/format";

/**
 * Envelop voor het thema "mandarijn": een greige papieren envelop over het hele scherm met dunne zwarte lijnen langs de
 * vouwen. Op de punt van de klep zit een strook plakband met de namen in handschrift. Bij het openen laat het
 * plakband los, klapt de klep omhoog en schuift de envelop omlaag.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;
const serif = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const sans = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const EASE = "cubic-bezier(.6,0,.2,1)";
const FLAP = 46; // hoogte van de klep in % van het scherm
const INK = "var(--inv-envelopeCard)";

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

export function MandarijnEnvelope({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const base = col("envelope");
  const shade = (pct: number, mix: "white" | "black") => `color-mix(in srgb, ${base} ${pct}%, ${mix})`;
  const fade: CSSProperties = { opacity: opening ? 0 : 1, transition: "opacity 280ms ease" };
  const size = 1.5 * fitScale(to, 9);
  const date = formatDateDots(config.date);

  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ perspective: "1600px", containerType: "size", pointerEvents: opening ? "none" : "auto" }}>
      <div
        className="absolute inset-0"
        style={{ transform: opening ? "translateY(165%)" : "none", transition: `transform 750ms ${EASE} ${opening ? "750ms" : "0ms"}` }}
      >
        {/* Achterkant */}
        <div className="absolute inset-0" style={{ background: shade(92, "black") }} />

        {/* Zijvouwen en onderklep, met een dunne zwarte lijn langs de vouw */}
        {[
          { clip: `polygon(0 0, 50% ${FLAP}%, 0 100%)`, bg: shade(94, "white") },
          { clip: `polygon(100% 0, 50% ${FLAP}%, 100% 100%)`, bg: shade(96, "black") },
          { clip: `polygon(0 100%, 50% ${FLAP - 4}%, 100% 100%)`, bg: base },
        ].map((f, i) => (
          <div key={i} className="absolute inset-0" style={{ filter: "drop-shadow(0 0 5px rgb(0 0 0 / .14))" }}>
            <div className="absolute inset-0" style={{ clipPath: f.clip, background: f.bg }} />
          </div>
        ))}
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" stroke={INK}>
          <path d={`M0 0 L50 ${FLAP} L100 0 M0 100 L50 ${FLAP - 4} L100 100`} vectorEffect="non-scaling-stroke" style={{ strokeWidth: "1px", opacity: 0.55 }} />
        </svg>

        {/* Adres onder de klep */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[4%] z-[2] flex flex-col items-center justify-end gap-[3cqh] text-center"
          style={{ top: `${FLAP + 8}%`, ...fade }}
        >
          <div className="mt-auto flex flex-col items-center" style={{ color: INK, ...sans }}>
            <p className="uppercase" style={{ fontSize: "min(2.9cqw, 1.5cqh)", letterSpacing: "0.3em" }}>
              {to.personal ? to.eyebrow : "Save the date"}
            </p>
            {date && (
              <p className="mt-[1.6cqh]" style={{ ...serif, color: INK, fontSize: "min(5.4cqw, 2.6cqh)", lineHeight: 1, letterSpacing: "0.2em" }}>
                {date}
              </p>
            )}
          </div>
          <OpenButton background={col("envelopeCard")} color={col("accent")} />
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
            transition: `transform 600ms ${EASE} ${opening ? "250ms" : "0ms"}, z-index 0s linear ${opening ? "550ms" : "0ms"}`,
          }}
        >
          <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", filter: "drop-shadow(0 4px 6px rgb(0 0 0 / .16))" }}>
            <div className="absolute inset-0" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: `linear-gradient(180deg, ${shade(86, "white")}, ${base})` }} />
            <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" fill="none" stroke={INK}>
              <path d="M0 0 L50 100 L100 0" vectorEffect="non-scaling-stroke" style={{ strokeWidth: "1.2px" }} />
            </svg>
          </div>
          <div
            className="absolute inset-0"
            style={{ transform: "rotateX(180deg)", backfaceVisibility: "hidden", clipPath: "polygon(0 100%, 100% 100%, 50% 0)", backgroundColor: col("envelopeCard"), backgroundImage: "conic-gradient(color-mix(in srgb, var(--inv-accent) 22%, var(--inv-envelopeCard)) 25%, transparent 0 50%, color-mix(in srgb, var(--inv-accent) 22%, var(--inv-envelopeCard)) 0 75%, transparent 0)", backgroundSize: "9cqw 9cqw" }}
          />
        </div>

        {/* Halve cirkel met de namen op de punt van de klep */}
        <div
          className="pointer-events-none absolute left-1/2 z-[4] -translate-x-1/2 -translate-y-1/2"
          style={{
            top: `${FLAP - 1}%`,
            width: "min(66cqw, 36cqh)",
            opacity: opening ? 0 : 1,
            transform: opening ? "translate(-50%, -50%) translateY(-1.4rem)" : "translate(-50%, -50%)",
            transition: "opacity 300ms ease, transform 400ms ease",
          }}
        >
          <div className="text-center" style={{ background: col("envelopeCard"), borderRadius: "999px 999px 0 0", boxShadow: "0 0.5rem 1rem -0.4rem rgb(0 0 0 / .3)", padding: "9cqw 6cqw 4cqw" }}>
            <p
              aria-label={joinNames(to)}
              className="font-bold uppercase [overflow-wrap:anywhere]"
              style={{ ...serif, color: col("accent"), fontSize: `min(${size * 3.2}cqw, ${size * 1.6}cqh)`, lineHeight: 1.1, letterSpacing: "0.04em" }}
            >
              {to.second ? (
                <>
                  {to.first}
                  <span className="block" style={{ fontSize: "0.7em" }}>&amp;</span>
                  {to.second}
                </>
              ) : (
                to.first
              )}
            </p>
          </div>
        </div>
      </div>

      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
