"use client";

import type { CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { OpenButton } from "./open-button";
import { fitScale, joinNames, useAddress } from "./address";
import { formatDateDots } from "@/lib/invitation/format";
import { AuraField } from "./aura-art";

/**
 * Openingsscherm voor het thema "aura": een kleurverloop over het hele scherm met een lichte papieren kaart waarop de
 * namen staan. Bij het openen zakt de kaart weg en schuift het verloop omhoog.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const serif = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const sans = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const EASE = "cubic-bezier(.6,0,.2,1)";

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

export function AuraEnvelope({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const size = 1.5 * fitScale(to, 9);
  const date = formatDateDots(config.date);

  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ containerType: "size", pointerEvents: opening ? "none" : "auto" }}>
      <div className="absolute inset-0" style={{ transform: opening ? "translateY(-105%)" : "none", transition: `transform 800ms ${EASE} ${opening ? "350ms" : "0ms"}` }}>
        <AuraField className="h-full [&>div:last-child]:h-full" style={{ color: col("text") }}>
          <div className="flex h-full flex-col items-center justify-center px-[9cqw]">
            <div
              className="w-full max-w-[24rem] text-center"
              style={{
                background: col("surface"),
                padding: "min(11cqw, 6cqh) 6cqw",
                boxShadow: "0 1.2rem 2.4rem -1.4rem rgb(40 20 10 / 0.5)",
                opacity: opening ? 0 : 1,
                transform: opening ? "scale(.96)" : "none",
                transition: "opacity 350ms ease, transform 450ms ease",
              }}
            >
              <p className="uppercase" style={{ ...sans, color: col("muted"), fontSize: "min(2.8cqw, 1.5cqh)", letterSpacing: "0.26em" }}>
                {to.personal ? to.eyebrow : "Wij gaan trouwen"}
              </p>
              <p
                aria-label={joinNames(to)}
                className="mt-[3.5cqh] [overflow-wrap:anywhere]"
                style={{ ...serif, fontSize: `min(${size * 3.4}cqw, ${size * 1.7}cqh)`, lineHeight: 1.08 }}
              >
                {to.second ? (
                  <>
                    {to.first}
                    <span className="block" style={{ fontSize: "0.5em", lineHeight: 1.6 }}>&amp;</span>
                    {to.second}
                  </>
                ) : (
                  to.first
                )}
              </p>
              {date && (
                <>
                  <span aria-hidden="true" className="mx-auto mt-[4cqh] block h-px w-9" style={{ background: "currentColor", opacity: 0.7 }} />
                  <p className="mt-[2.5cqh]" style={{ ...serif, fontSize: "min(4.6cqw, 2.3cqh)", letterSpacing: "0.08em" }}>
                    {date}
                  </p>
                </>
              )}
            </div>
            <div className="mt-[5cqh]" style={{ opacity: opening ? 0 : 1, transition: "opacity 250ms ease" }}>
              <OpenButton background={col("surface")} color={col("text")} />
            </div>
          </div>
        </AuraField>
      </div>
      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
