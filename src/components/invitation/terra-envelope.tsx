"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { ARCH_TONES, ArchStripes, VRule } from "./terra-art";
import { nameSize } from "./terra";
import { OpenButton } from "./open-button";
import { AddressEyebrow, joinNames, useAddress } from "./address";

/**
 * Animatie voor het thema "terra": een terracotta envelop met een boog van lichte banen en een rond zegel.
 * De klep klapt open, de envelop schuift omlaag en de uitnodiging verschijnt.
 * De doorkijk (TerraReveal, onderaan) is een grote boog waar je onderdoor naar de uitnodiging gaat.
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

// ---------- Doorkijk: onder de grote boog door ----------

/** Maat van de boog: meeschalend met de breedte, op lage en brede schermen begrensd door de hoogte. */
const UNIT = "min(1cqw, 0.58cqh)";
const u = (n: number) => `calc(${n} * var(--u))`;

/** Halve breedte van de doorgang, breedte van een baan en van de tussenruimte (in eenheden). */
const OPENING = 24;
const BAND = 4;
const GAP = 1.4;
/** Banen van binnen naar buiten, dezelfde tinten als de streepjesboog op de kaart. */
const TONES = [...ARCH_TONES].reverse();
const ARCH = BAND * TONES.length + GAP * (TONES.length - 1);

/**
 * De boog is één vorm (de doorgang) met schaduwringen eromheen: de banen en daarbuiten het vlak in de
 * achtergrondkleur. Zo blijft de doorgang echt open en groeit alles in één beweging mee.
 */
const RINGS = [
  ...TONES.flatMap((tone, i) => {
    const start = i * (BAND + GAP);
    const band = `0 0 0 ${u(start + BAND)} ${tone}`;
    return i < TONES.length - 1 ? [band, `0 0 0 ${u(start + BAND + GAP)} var(--inv-background)`] : [band];
  }),
  "0 0 0 300cqmax var(--inv-background)",
].join(", ");

/** Bovenkant van de buitenste baan, als deel van de schermhoogte. */
const ARCH_TOP = "36%";

/** Hoe ver de boog op je afkomt: genoeg om de doorgang breder dan het scherm te maken, ook op brede schermen. */
function useWalkThrough() {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(4);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const { clientWidth: w, clientHeight: h } = el;
      const unit = Math.min(w, 0.58 * h) / 100;
      if (unit > 0) setScale(Math.max(4, (1.12 * w) / (OPENING * 2 * unit)));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, scale };
}

export function TerraReveal({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const walk = useWalkThrough();
  const size = Math.max(6, nameSize(to.first, to.second) * 0.7);
  const fade: CSSProperties = { opacity: opening ? 0 : 1, transition: "opacity 280ms ease" };
  const openingTop = `calc(${ARCH_TOP} + ${ARCH} * var(--u))`;
  return (
    <div ref={walk.ref} className="absolute inset-0 z-30 overflow-hidden" style={{ containerType: "size", pointerEvents: opening ? "none" : "auto" }}>
      <div
        className="absolute inset-0"
        style={{ "--u": UNIT, opacity: opening ? 0 : 1, transition: `opacity 320ms ease ${opening ? "1380ms" : "0ms"}` } as CSSProperties}
      >
        {/* De boog: bij het openen komt hij op je af tot je eronderdoor bent. */}
        <div
          aria-hidden="true"
          className="absolute"
          style={{
            left: `calc(50% - ${OPENING} * var(--u))`,
            width: u(OPENING * 2),
            top: openingTop,
            bottom: u(-(ARCH + 10)),
            borderRadius: "999cqmax 999cqmax 0 0",
            boxShadow: RINGS,
            transformOrigin: `50% calc(80cqh - ${ARCH_TOP} - ${ARCH} * var(--u))`,
            transform: opening ? `scale(${walk.scale})` : "none",
            transition: "transform 1600ms cubic-bezier(.65,0,.35,1)",
            willChange: "transform",
          }}
        >
          {/* Warme gloed in de doorgang; die trekt op zodra je gaat lopen, met de uitnodiging erachter. */}
          <div
            className="absolute inset-0"
            style={{
              borderRadius: "inherit",
              background: "linear-gradient(180deg, color-mix(in srgb, var(--inv-accent) 30%, var(--inv-background)), color-mix(in srgb, var(--inv-accent) 8%, var(--inv-background)) 70%)",
              boxShadow: "inset 0 0 6cqw rgb(60 30 15 / .2)",
              opacity: opening ? 0 : 1,
              transition: `opacity 650ms ease ${opening ? "150ms" : "0ms"}`,
            }}
          />
        </div>

        <div
          className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center justify-center px-[8cqw] text-center"
          style={{ height: ARCH_TOP, color: col("text"), ...fade }}
        >
          <AddressEyebrow style={{ marginBottom: u(3) }}>{to.eyebrow}</AddressEyebrow>
          <p aria-label={joinNames(to, "en")} style={{ ...heading, fontSize: `calc(${size} * var(--u))`, lineHeight: 1.12, textTransform: "uppercase", fontWeight: 500 }}>
            <span className="block">{to.first}</span>
            {to.second && (
              <>
                <span className="block" style={{ ...script, textTransform: "none", fontSize: "1.1em", margin: "0.05em 0", color: col("accent") }}>
                  en
                </span>
                <span className="block">{to.second}</span>
              </>
            )}
          </p>
        </div>

        <div className="pointer-events-none absolute inset-x-0 flex justify-center" style={{ bottom: "11%" }}>
          <OpenButton opening={opening} />
        </div>
      </div>

      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
