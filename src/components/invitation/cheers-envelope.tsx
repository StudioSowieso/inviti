"use client";

import type { CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { nameScale } from "@/lib/invitation/format";
import { OpenButton } from "./open-button";
import { useAddress } from "./address";
import { WavyPhoto, Heart } from "./cheers-art";

/**
 * Animatie voor het thema "cheers": een crèmekleurige kaart met een golvend fotokader en de namen er speels overheen,
 * met een enveloppe die er schuin onder uitsteekt. Bij openen schuift de kaart omhoog uit beeld.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const marker = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const slab = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const EASE = "cubic-bezier(.6,0,.2,1)";

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

export function CheersEnvelope({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const k = nameScale(7, to.first, to.second ?? "");
  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ pointerEvents: opening ? "none" : "auto" }}>
      {/* tafel */}
      <div className="absolute inset-0" style={{ background: col("envelope"), opacity: opening ? 0 : 1, transition: `opacity 450ms ease ${opening ? "700ms" : "0ms"}` }} />
      {/* de envelop steekt rechtsonder achter de kaart uit */}
      <div
        aria-hidden="true"
        className="absolute right-[2%] bottom-[2%] h-[44%] w-[66%]"
        style={{ background: `color-mix(in srgb, ${col("envelope")} 82%, black)`, boxShadow: "0 10px 20px -10px rgb(0 0 0 / .45)", opacity: opening ? 0 : 1, transition: "opacity 300ms ease" }}
      />
      {/* de kaart */}
      <div
        className="absolute inset-x-[7%] top-[5%] bottom-[9%] overflow-hidden px-[8%] pt-[9%] text-center"
        style={{
          background: col("background"),
          color: col("text"),
          boxShadow: "0 18px 30px -16px rgb(0 0 0 / .5)",
          transform: opening ? "translateY(-120%) rotate(-3deg)" : "none",
          transition: `transform 800ms ${EASE} ${opening ? "100ms" : "0ms"}`,
          ...slab,
        }}
      >
        <p className="text-[2.1rem] leading-[1.02]" style={{ ...marker, color: col("accent") }}>
          {to.personal ? to.eyebrow : "Jullie zijn uitgenodigd"}
        </p>
        <div className="relative mt-3">
          <WavyPhoto className="mx-auto w-[72%]" />
          <p
            className="absolute -bottom-[2.6rem] left-[-2%] text-left leading-[0.98] -rotate-[5deg]"
            style={{ ...marker, color: col("accent"), fontSize: `${2.4 * k}rem`, textShadow: "0 0 0.4rem var(--inv-background), 0 0 0.2rem var(--inv-background)" }}
          >
            <span className="block">{to.first}</span>
            {to.second && (
              <span className="block pl-[1.3em]">
                &amp; {to.second}
                <Heart className="ml-1.5 inline-block w-[0.42em]" style={{ color: col("surfaceAlt") }} />
              </span>
            )}
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-[6%] flex justify-center">
          <OpenButton opening={opening} />
        </div>
      </div>
      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
