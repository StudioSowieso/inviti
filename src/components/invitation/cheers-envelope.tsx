"use client";

import type { CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { OpenButton } from "./open-button";
import { fitScale, joinNames, useAddress } from "./address";
import { Heart, wavyRectPath } from "./cheers-art";

/**
 * Envelop voor het thema "cheers" (Lang leve): een zachtroze envelop over het hele scherm met een licht golvende klep,
 * een dunne oranje golflijn, een hartzegel en de namen in stiftletters op een crème etiket. Bij het openen springt het
 * zegel weg, klapt de klep omhoog en schuift de envelop omlaag.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const marker = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const slab = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const EASE = "cubic-bezier(.6,0,.2,1)";

const FLAP = 46; // hoogte van de klep in % van het scherm

/** Golvende onderrand van de klep, in procenten van het klepvlak: van linksboven via de punt naar rechtsboven. */
const WAVE: [number, number][] = Array.from({ length: 161 }, (_, i) => {
  const x = (i / 160) * 100;
  const edge = 96 - Math.abs(x - 50) * 1.92;
  return [x, Math.max(0, edge + 1.1 * Math.sin((i / 160) * Math.PI * 2 * 8))];
});
const FLAP_CLIP = `polygon(0 0, ${WAVE.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(", ")}, 100% 0)`;
const FLAP_LINE = `M${WAVE.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L")}`;
const LABEL_FRAME = wavyRectPath(100, 70, 1.5, 16, 3);

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

export function CheersEnvelope({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  // Zacht roze: de felle accentkleur gemengd met het papier.
  const base = `color-mix(in srgb, ${col("accent")} 30%, ${col("background")})`;
  const ink = col("accent");
  const shade = (pct: number, mix: "white" | "black") => `color-mix(in srgb, ${base} ${pct}%, ${mix})`;
  const fade: CSSProperties = { opacity: opening ? 0 : 1, transition: "opacity 280ms ease" };

  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ perspective: "1600px", containerType: "size", pointerEvents: opening ? "none" : "auto" }}>
      <div
        className="absolute inset-0"
        style={{ transform: opening ? "translateY(165%)" : "none", transition: `transform 750ms ${EASE} ${opening ? "750ms" : "0ms"}` }}
      >
        {/* Achterkant */}
        <div className="absolute inset-0" style={{ background: shade(93, "black") }} />

        {/* Zijvouwen en onderklep */}
        {[
          { clip: `polygon(0 0, 50% ${FLAP}%, 0 100%)`, bg: shade(96, "white") },
          { clip: `polygon(100% 0, 50% ${FLAP}%, 100% 100%)`, bg: shade(97, "black") },
          { clip: `polygon(0 100%, 50% ${FLAP - 4}%, 100% 100%)`, bg: base },
        ].map((f, i) => (
          <div key={i} className="absolute inset-0" style={{ filter: "drop-shadow(0 0 6px rgb(90 30 50 / .16))" }}>
            <div className="absolute inset-0" style={{ clipPath: f.clip, background: f.bg }} />
          </div>
        ))}

        {/* Etiket met de namen */}
        <div className="pointer-events-none absolute inset-x-0 z-[2] flex flex-col items-center px-[7cqw] text-center" style={{ top: `${FLAP + 11}%`, ...fade }}>
          <div className="relative w-full -rotate-[1deg] px-[7cqw] py-[7cqw]" style={{ background: col("background"), boxShadow: "0 3cqw 6cqw -3cqw rgb(90 30 50 / .3)" }}>
            <svg aria-hidden="true" viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none">
              <path d={LABEL_FRAME} stroke="var(--inv-surfaceAlt)" strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: "1.5px" }} />
            </svg>
            <p className="relative font-semibold tracking-[0.2em] uppercase" style={{ ...slab, color: col("text"), fontSize: "2.9cqw" }}>
              {to.personal ? to.eyebrow : "Jullie zijn uitgenodigd"}
            </p>
            <p className="relative mt-[2cqw] leading-[1] text-balance [overflow-wrap:anywhere]" style={{ ...marker, color: ink, fontSize: `${(12 * fitScale(to, 7)).toFixed(1)}cqw` }}>
              {joinNames(to)}
            </p>
          </div>
          <OpenButton background={ink} color={col("background")} style={{ marginTop: "8cqw" }} />
        </div>

        {/* Klep met golvende rand */}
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
          <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", filter: "drop-shadow(0 4px 6px rgb(90 30 50 / .18))" }}>
            <div className="absolute inset-0" style={{ clipPath: FLAP_CLIP, background: `linear-gradient(180deg, ${shade(88, "white")}, ${base})` }} />
            <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
              <path d={FLAP_LINE} stroke="var(--inv-surfaceAlt)" strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: "2px" }} />
            </svg>
          </div>
          <div
            className="absolute inset-0"
            style={{ transform: "rotateX(180deg)", backfaceVisibility: "hidden", clipPath: "polygon(0 100%, 100% 100%, 50% 0)", background: `color-mix(in srgb, ${col("surfaceAlt")} 35%, ${col("background")})` }}
          />
        </div>

        {/* Hartzegel op de punt van de klep */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 z-[4] grid place-items-center rounded-full"
          style={{
            top: `${FLAP - 2}%`,
            width: "16cqw",
            height: "16cqw",
            marginLeft: "-8cqw",
            marginTop: "-8cqw",
            background: col("surfaceAlt"),
            boxShadow: `0 0 0 1cqw ${col("background")}, 0 1.5cqw 3cqw rgb(90 30 50 / .22)`,
            opacity: opening ? 0 : 1,
            transform: opening ? "scale(1.5) rotate(20deg)" : "rotate(-8deg)",
            transition: "opacity 300ms ease, transform 400ms ease",
          }}
        >
          <Heart className="w-[8cqw]" style={{ color: col("background") }} />
        </div>
      </div>

      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
