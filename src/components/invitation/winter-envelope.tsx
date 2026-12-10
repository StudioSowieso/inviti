"use client";

import type { CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { FirBranch, PineCone } from "./winter-art";
import { nameSize } from "./winter";
import { OpenButton } from "./open-button";
import { AddressEyebrow, joinNames, useAddress } from "./address";

/**
 * Animatie voor het thema "winter": een kraftpapieren envelop met een dennentak en een rond zegel met een dennenappel.
 * De klep klapt open, de envelop schuift omlaag en de uitnodiging verschijnt.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const body = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;

const FLAP = 48;
const EASE = "cubic-bezier(.6,0,.2,1)";

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

export function WinterEnvelope({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const size = nameSize(to.first, to.second) * 0.9;
  const fade: CSSProperties = { opacity: opening ? 0 : 1, transition: "opacity 250ms ease" };
  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ perspective: "1600px", containerType: "inline-size", pointerEvents: opening ? "none" : "auto", "--inv-fill": col("envelope") } as CSSProperties}>
      <div
        className="absolute inset-0"
        style={{
          transform: opening ? "translateY(165%)" : "none",
          transition: `transform 700ms ${EASE} ${opening ? "520ms" : "0ms"}`,
          background: col("background"),
        }}
      >
        <div className="absolute inset-0" style={{ background: col("envelope") }} />
        <div
          className="absolute inset-0"
          style={{
            clipPath: `polygon(0 0, 50% ${FLAP - 2}%, 100% 0, 100% 100%, 0 100%)`,
            background: `linear-gradient(180deg, color-mix(in srgb, ${col("envelope")} 96%, white), color-mix(in srgb, ${col("envelope")} 92%, black))`,
          }}
        />

        {/* Dennentak rechtsonder op de voorkant */}
        <FirBranch className="absolute z-[1]" style={{ right: "-12cqw", bottom: "-4cqw", width: "62cqw", color: col("accent"), transform: "rotate(-18deg)", ...fade }} />

        <div className="absolute inset-x-0 z-[2] text-center" style={{ top: `${FLAP + 10}%`, color: col("text"), ...fade }}>
          <AddressEyebrow style={{ marginBottom: "4cqw" }}>{to.eyebrow}</AddressEyebrow>
          <p aria-label={joinNames(to)} className="uppercase" style={{ ...heading, fontSize: `${size}cqw`, lineHeight: 1.2, letterSpacing: "0.2em" }}>
            <span className="block">{to.first}</span>
            {to.second && (
              <>
                <span className="block" style={{ fontSize: "0.6em", margin: "0.3em 0", letterSpacing: 0 }}>
                  &amp;
                </span>
                <span className="block">{to.second}</span>
              </>
            )}
          </p>
          <OpenButton style={{ marginTop: "10cqw" }} />
        </div>

        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: `${FLAP}%`,
            transformStyle: "preserve-3d",
            transformOrigin: "top",
            transform: opening ? "rotateX(180deg)" : "rotateX(0deg)",
            zIndex: opening ? 1 : 3,
            transition: `transform 700ms ${EASE} ${opening ? "120ms" : "0ms"}, z-index 0s linear ${opening ? "420ms" : "0ms"}`,
            filter: "drop-shadow(0 5px 7px rgb(0 0 0 / .18))",
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              backfaceVisibility: "hidden",
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              background: `linear-gradient(180deg, color-mix(in srgb, ${col("envelope")} 90%, white), ${col("envelope")})`,
            }}
          />
          <div
            className="absolute left-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
            style={{
              top: "calc(100% - 3cqw)",
              width: "20cqw",
              height: "20cqw",
              background: col("accent"),
              color: col("background"),
              backfaceVisibility: "hidden",
              boxShadow: "0 5px 9px rgb(0 0 0 / .28)",
            }}
          >
            <PineCone style={{ width: "9cqw", color: col("background"), "--inv-fill": col("accent") } as CSSProperties} />
          </div>
          <div
            className="absolute inset-0"
            style={{ transform: "rotateX(180deg)", backfaceVisibility: "hidden", clipPath: "polygon(0 100%, 100% 100%, 50% 0)", background: col("surface") }}
          />
        </div>
      </div>

      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
