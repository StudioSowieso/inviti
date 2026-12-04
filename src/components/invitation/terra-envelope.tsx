"use client";

import type { CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { ArchStripes, VRule } from "./terra-art";
import { nameSize } from "./terra";
import { OpenButton } from "./open-button";
import { AddressEyebrow, joinNames, useAddress } from "./address";

/**
 * Animatie voor het thema "terra": een terracotta envelop met een boog van lichte banen en een rond zegel.
 * De klep klapt open, de envelop schuift omlaag en de uitnodiging verschijnt.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;
const body = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;

const FLAP = 46;
const EASE = "cubic-bezier(.6,0,.2,1)";

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

/** Banen op de voorkant: wit, en steeds doorzichtiger. */
const LIGHT = ["var(--inv-background)", "color-mix(in srgb, var(--inv-background) 70%, transparent)", "color-mix(in srgb, var(--inv-background) 45%, transparent)", "color-mix(in srgb, var(--inv-background) 25%, transparent)", "var(--inv-background)"];

export function TerraEnvelope({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const size = Math.max(5.8, nameSize(to.first, to.second) * 0.62);
  const fade: CSSProperties = { opacity: opening ? 0 : 1, transition: "opacity 250ms ease" };
  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ perspective: "1600px", containerType: "inline-size", pointerEvents: opening ? "none" : "auto" }}>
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

        {/* Boog van banen onderaan de voorkant */}
        <ArchStripes className="absolute z-[1]" colors={LIGHT} style={{ left: "30cqw", bottom: 0, width: "40cqw", ...fade }} />

        <div className="absolute inset-x-0 z-[2] text-center" style={{ top: `${FLAP + 7}%`, color: col("background"), ...fade }}>
          <AddressEyebrow style={{ marginBottom: "3cqw" }}>{to.eyebrow}</AddressEyebrow>
          <p aria-label={joinNames(to, "en")} style={{ ...heading, fontSize: `${size}cqw`, lineHeight: 1.12, textTransform: "uppercase", fontWeight: 500 }}>
            <span className="block">{to.first}</span>
            {to.second && (
              <>
                <span className="block" style={{ ...script, textTransform: "none", fontSize: "1.1em", margin: "0.05em 0" }}>
                  en
                </span>
                <span className="block">{to.second}</span>
              </>
            )}
          </p>
          <VRule className="mx-auto" style={{ height: "7cqw", marginTop: "6cqw", background: col("background"), opacity: 0.8 }} />
          <OpenButton background={col("background")} color={`color-mix(in srgb, ${col("envelope")} 62%, black)`} style={{ marginTop: "4cqw" }} />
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
              width: "19cqw",
              height: "19cqw",
              background: col("background"),
              backfaceVisibility: "hidden",
              boxShadow: "0 5px 9px rgb(0 0 0 / .25)",
            }}
          >
            <ArchStripes colors={["var(--inv-accent)"]} style={{ width: "10cqw" }} />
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
