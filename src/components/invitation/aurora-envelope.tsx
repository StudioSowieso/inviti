"use client";

import type { CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { OpenButton } from "./open-button";
import { fitScale, joinNames, useAddress } from "./address";
import { formatDateDots } from "@/lib/invitation/format";
import { AuroraField } from "./aurora-art";

/**
 * Openingsscherm voor het thema "aurora": een kleurverloop over het hele scherm met dunne witte namen
 * tussen twee lijnen. Bij het openen vervagen de namen en schuift het verloop omhoog.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;
const sans = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const EASE = "cubic-bezier(.6,0,.2,1)";

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

export function AuroraEnvelope({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const size = 1.5 * fitScale(to, 9);
  const date = formatDateDots(config.date);

  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ containerType: "size", pointerEvents: opening ? "none" : "auto" }}>
      <div className="absolute inset-0" style={{ transform: opening ? "translateY(-105%)" : "none", transition: `transform 800ms ${EASE} ${opening ? "350ms" : "0ms"}` }}>
        <AuroraField shade className="h-full [&>div:last-child]:h-full" style={{ color: col("surface") }}>
          <div className="flex h-full flex-col items-center justify-center px-[9cqw] text-center" style={{ textShadow: "0 0 1.4rem rgb(120 50 20 / 0.28)" }}>
            <div
              className="w-full max-w-[24rem]"
              style={{ opacity: opening ? 0 : 1, transform: opening ? "scale(.97)" : "none", transition: "opacity 350ms ease, transform 450ms ease" }}
            >
              <span aria-hidden="true" className="mx-auto mb-[4cqh] block h-px w-full" style={{ background: "currentColor", opacity: 0.6 }} />
              <p className="uppercase" style={{ ...sans, fontSize: "min(2.8cqw, 1.5cqh)", letterSpacing: "0.28em" }}>
                {to.personal ? to.eyebrow : "Wij gaan trouwen"}
              </p>
              <p
                aria-label={joinNames(to)}
                className="mt-[3cqh] [overflow-wrap:anywhere]"
                style={{ ...script, fontWeight: 500, fontSize: `min(${size * 4.2}cqw, ${size * 2.1}cqh)`, lineHeight: 1.04 }}
              >
                {to.second ? (
                  <>
                    {to.first}
                    <span className="block" style={{ fontSize: "0.5em", lineHeight: 1.5 }}>&amp;</span>
                    {to.second}
                  </>
                ) : (
                  to.first
                )}
              </p>
              {date && (
                <p className="mt-[3cqh] uppercase" style={{ ...sans, fontSize: "min(3cqw, 1.6cqh)", letterSpacing: "0.3em" }}>
                  {date}
                </p>
              )}
              <span aria-hidden="true" className="mx-auto mt-[4cqh] block h-px w-full" style={{ background: "currentColor", opacity: 0.6 }} />
            </div>
            <div className="mt-[6cqh]" style={{ opacity: opening ? 0 : 1, transition: "opacity 250ms ease" }}>
              <OpenButton background={col("surface")} color={col("text")} />
            </div>
          </div>
        </AuroraField>
      </div>
      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
