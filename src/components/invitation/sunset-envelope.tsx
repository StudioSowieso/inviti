"use client";

import type { CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { HalfCard, script } from "./sunset";
import { PAPER_NOISE } from "./nature";
import { nameScale } from "@/lib/invitation/format";
import { OpenButton } from "./open-button";
import { useAddress } from "./address";

/**
 * Animaties voor het thema "sunset", bewust rustig gehouden: een oranje vlak met veel ruimte en één blikvanger.
 * - SunsetEnvelope: een perzikkleurige envelop met een rond label met golvende rand. Bij openen valt het label weg,
 *   gaat de klep open en schuift de envelop omlaag.
 * - SunsetReveal ("Doorkijk"): een halfrond kaartje met de namen op een tweede, perzikkleurige boog. De twee
 *   schuiven elk naar een kant.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;

const EASE = "cubic-bezier(.6,0,.2,1)";

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

function TapArea({ opening, onOpen }: { opening: boolean; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
  );
}

function Backdrop({ opening, delay }: { opening: boolean; delay: number }) {
  return (
    <div
      className="absolute inset-0"
      style={{ background: col("background"), backgroundImage: PAPER_NOISE, opacity: opening ? 0 : 1, transition: `opacity 600ms ease ${opening ? delay : 0}ms` }}
    />
  );
}

// ---------- Envelop met label ----------

/** Rond label met golvende rand (viewBox 100x100). */
function scallopCircle(n: number, R: number) {
  const pt = (k: number) => {
    const a = (k / n) * Math.PI * 2 - Math.PI / 2;
    return `${(50 + R * Math.cos(a)).toFixed(2)} ${(50 + R * Math.sin(a)).toFixed(2)}`;
  };
  const r = (R * Math.sin(Math.PI / n)).toFixed(2);
  let d = `M${pt(0)}`;
  for (let k = 1; k <= n; k++) d += ` A ${r} ${r} 0 0 1 ${pt(k)}`;
  return `${d} Z`;
}

const TAG_PATH = scallopCircle(18, 45);

const FLAP = 44;

export function SunsetEnvelope({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const flapOut = `linear-gradient(180deg, color-mix(in srgb, ${col("surface")} 84%, white), color-mix(in srgb, ${col("surface")} 94%, ${col("envelope")}))`;
  const flapIn = `color-mix(in srgb, ${col("surface")} 78%, ${col("envelope")})`;
  const at = (ms: number) => (opening ? `${ms}ms` : "0ms");

  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ perspective: "1600px", containerType: "size", pointerEvents: opening ? "none" : "auto" }}>
      <Backdrop opening={opening} delay={850} />

      {/* envelop en label schuiven aan het eind samen naar beneden weg */}
      <div
        className="absolute inset-x-[9%] top-[17%] bottom-[24%]"
        style={{ transform: opening ? "translateY(150%)" : "none", transition: `transform 700ms ${EASE} ${at(820)}`, transformStyle: "preserve-3d" }}
      >
        <div className="absolute inset-0 rounded-[0.4rem]" style={{ background: col("surface"), backgroundImage: PAPER_NOISE, boxShadow: "0 22px 34px -22px rgb(60 20 5 / .6)" }} />
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: `${FLAP}%`,
            transformStyle: "preserve-3d",
            transformOrigin: "top",
            transform: opening ? "rotateX(180deg)" : "rotateX(0deg)",
            zIndex: opening ? 0 : 2,
            transition: `transform 600ms ${EASE} ${at(220)}, z-index 0s linear ${at(430)}`,
          }}
        >
          <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", filter: "drop-shadow(0 3px 6px rgb(120 45 10 / .28))" }}>
            <div className="absolute inset-0" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: flapOut }} />
          </div>
          <div className="absolute inset-0" style={{ transform: "rotateX(180deg)", backfaceVisibility: "hidden", clipPath: "polygon(0 100%, 100% 100%, 50% 0)", background: flapIn }} />
        </div>

        {/* label met de namen, op de punt van de klep */}
        <div
          className="pointer-events-none absolute left-1/2 z-[4] aspect-square"
          style={{
            top: `${FLAP + 8}%`,
            width: "min(68%, 44cqh)",
            transform: opening ? "translate(-50%, -50%) translateY(35%) scale(0.92)" : "translate(-50%, -50%)",
            opacity: opening ? 0 : 1,
            transition: `transform 380ms ${EASE}, opacity 300ms ease`,
            filter: "drop-shadow(0 8px 10px rgb(60 20 5 / .22))",
          }}
        >
          <svg viewBox="0 0 100 100" aria-hidden="true" className="block h-full w-full">
            <path d={TAG_PATH} fill="#fffaf2" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center px-[12%] text-center">
            <span className="text-[0.46rem] font-medium tracking-[0.22em] whitespace-nowrap uppercase" style={{ color: col("muted") }}>
              {to.eyebrow}
            </span>
            <span className="mt-2 leading-[1.05]" style={{ ...heading, color: col("accent"), fontSize: `${1.6 * nameScale(8, to.first, to.second ?? "")}rem` }}>
              {to.first}
              {to.second && (
                <>
                  <span className="block text-[1.3rem] leading-[0.95]" style={{ ...script, color: col("text") }}>
                    &amp;
                  </span>
                  {to.second}
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-[10%] z-[5] flex justify-center">
        <OpenButton opening={opening} background={col("surface")} color={col("text")} />
      </div>
      <TapArea opening={opening} onOpen={onOpen} />
    </div>
  );
}

// ---------- Doorkijk: twee bogen die elk naar een kant schuiven ----------

export function SunsetReveal({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const k = nameScale(9, to.first, to.second ?? "");
  const layer = (dir: -1 | 1, delay: number): CSSProperties => ({
    transform: opening ? `translateX(${dir * 135}%)` : "none",
    transition: `transform 1100ms cubic-bezier(.6,0,.25,1) ${opening ? delay : 0}ms`,
  });
  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ pointerEvents: opening ? "none" : "auto" }}>
      <Backdrop opening={opening} delay={750} />
      {/* perzikkleurige boog erachter, als een rand rond het kaartje */}
      <div aria-hidden="true" className="absolute inset-x-[7%] top-[15%] bottom-[11%]" style={layer(-1, 150)}>
        <HalfCard clip={false} tone="surface" className="h-full">
          {null}
        </HalfCard>
      </div>
      <div className="absolute inset-x-[11%] top-[calc(15%_+_1rem)] bottom-[calc(11%_+_1rem)] flex" style={layer(1, 0)}>
        <HalfCard clip={false} className="flex w-full flex-col items-center justify-end px-5 pb-[18%] text-center">
          <p className="text-[0.55rem] font-medium tracking-[0.28em] uppercase" style={{ color: col("muted") }}>
            {to.eyebrow}
          </p>
          <p className="mt-4 leading-[1.1] [overflow-wrap:anywhere]" style={{ ...heading, color: col("accent"), fontSize: `${2.5 * k}rem` }}>
            <span className="block">{to.first}</span>
            {to.second && (
              <>
                <span className="block text-[2rem] leading-[1]" style={{ ...script, color: col("text") }}>
                  &amp;
                </span>
                <span className="block">{to.second}</span>
              </>
            )}
          </p>
          <OpenButton opening={opening} className="mt-8" />
        </HalfCard>
      </div>
      <TapArea opening={opening} onOpen={onOpen} />
    </div>
  );
}
