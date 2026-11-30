"use client";

import type { CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { Barcode, FlightPath, Globe, Plane, Stamp } from "./reis-art";
import { Perforation, caps, nameSize, numericDate, stampNames } from "./reis";

/**
 * Animaties voor het thema "reis":
 * - ReisEnvelope: een donkerblauwe luchtpostenvelop met een rond zegel met een vliegtuigje. De klep klapt open en
 *   de envelop schuift omlaag.
 * - ReisReveal ("Doorkijk"): een instapkaart over het hele scherm. Een vliegtuigje vliegt langs de scheurlijn,
 *   waarna de kaart openscheurt en de uitnodiging verschijnt.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)", fontWeight: 500, fontVariantNumeric: "lining-nums" } satisfies CSSProperties;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;
const body = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;

const FLAP = 46;
const EASE = "cubic-bezier(.6,0,.2,1)";

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

function TapArea({ opening, onOpen }: { opening: boolean; onOpen: () => void }) {
  return <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />;
}

export function ReisEnvelope({ config, opening, onOpen }: Props) {
  const fade: CSSProperties = { opacity: opening ? 0 : 1, transition: "opacity 250ms ease" };
  const paper = col("envelope");
  const edge = `color-mix(in srgb, ${col("footerText")} 28%, transparent)`;
  const size = nameSize(config.partner1, config.partner2) * 0.72;
  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ perspective: "1600px", containerType: "inline-size", pointerEvents: opening ? "none" : "auto" }}>
      <div className="absolute inset-0" style={{ transform: opening ? "translateY(165%)" : "none", transition: `transform 700ms ${EASE} ${opening ? "520ms" : "0ms"}` }}>
        <div className="absolute inset-0" style={{ background: paper }} />
        <div className="absolute inset-0" style={{ clipPath: `polygon(0 0, 50% ${FLAP - 2}%, 100% 0, 100% 100%, 0 100%)`, background: `linear-gradient(180deg, color-mix(in srgb, ${paper} 94%, white), color-mix(in srgb, ${paper} 90%, black))` }} />
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" style={{ stroke: edge }}>
          <path d={`M0 100 L50 ${FLAP - 2} L100 100`} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </svg>

        {/* Adreslabel op de voorkant */}
        <div className="absolute z-[2] text-center" style={{ left: "9cqw", right: "9cqw", top: `${FLAP + 10}%`, background: col("envelopeCard"), color: col("text"), borderRadius: "2cqw", padding: "5cqw 4cqw", boxShadow: "0 10px 22px -12px rgb(0 0 0 / .55)", ...fade }}>
          <p style={{ ...caps(2.6, 0.3), opacity: 0.7 }}>Een ticket voor jou</p>
          <p aria-label={`${config.partner1} & ${config.partner2}`} className="uppercase [overflow-wrap:anywhere]" style={{ ...heading, fontSize: `${size}cqw`, lineHeight: 1.2, letterSpacing: "0.04em", marginTop: "2.5cqw" }}>
            {config.partner1} &amp; {config.partner2}
          </p>
          <span className="inline-flex" style={{ ...caps(2.7, 0.22), marginTop: "4.5cqw", padding: "2.8cqw 6cqw", background: col("text"), color: col("envelopeCard"), borderRadius: "var(--inv-radius)" }}>
            Tik om te openen
          </span>
        </div>
        <FlightPath className="absolute z-[1]" style={{ left: "4cqw", right: "4cqw", bottom: "5cqw", width: "92cqw", color: edge.replace("28%", "70%"), ...fade }} />

        {/* Klep met zegel */}
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: `${FLAP}%`,
            transformStyle: "preserve-3d",
            transformOrigin: "top",
            transform: opening ? "rotateX(180deg)" : "rotateX(0deg)",
            zIndex: opening ? 1 : 3,
            transition: `transform 700ms ${EASE} ${opening ? "120ms" : "0ms"}, z-index 0s linear ${opening ? "420ms" : "0ms"}`,
          }}
        >
          <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: `linear-gradient(180deg, color-mix(in srgb, ${paper} 88%, white), ${paper})` }}>
            <Globe className="mx-auto" style={{ width: "34cqw", marginTop: "9cqw", color: col("footerText"), opacity: 0.5 }} />
          </div>
          <div className="absolute left-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full" style={{ top: "calc(100% - 3cqw)", width: "20cqw", height: "20cqw", background: col("envelopeCard"), color: col("text"), backfaceVisibility: "hidden", boxShadow: `0 0 0 1.2cqw ${paper}, 0 0 0 1.6cqw ${col("envelopeCard")}, 0 6px 12px rgb(0 0 0 / .4)`, ...fade }}>
            <Plane style={{ width: "10cqw", rotate: "45deg" }} />
          </div>
          <div className="absolute inset-0" style={{ transform: "rotateX(180deg)", backfaceVisibility: "hidden", clipPath: "polygon(0 100%, 100% 100%, 50% 0)", background: col("surfaceAlt") }} />
        </div>
      </div>
      <TapArea opening={opening} onOpen={onOpen} />
    </div>
  );
}

const SPLIT = 70; // plek van de scheurlijn in % van het scherm

export function ReisReveal({ config, opening, onOpen }: Props) {
  const size = nameSize(config.partner1, config.partner2);
  const date = numericDate(config.date);
  const half = (up: boolean): CSSProperties => ({
    background: col("surface"),
    color: col("text"),
    transform: opening ? `translateY(${up ? -112 : 125}%) rotate(${up ? -5 : 7}deg)` : "none",
    transition: `transform 1050ms ${EASE} ${opening ? "680ms" : "0ms"}`,
    boxShadow: "0 0 26px rgb(0 0 0 / .3)",
  });
  const nameStyle: CSSProperties = { ...heading, fontSize: `${size}cqw`, lineHeight: 1.06, letterSpacing: "0.04em", textTransform: "uppercase" };
  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ containerType: "inline-size", pointerEvents: opening ? "none" : "auto" }}>
      {/* Bovenste deel van de kaart */}
      <div className="absolute inset-x-0 top-0 flex flex-col items-center justify-center px-[9cqw] text-center" style={{ height: `${SPLIT}%`, ...half(true) }}>
        <p style={{ ...caps(3, 0.34) }}>{config.kind ? "Reisticket" : "Huwelijksticket"}</p>
        <Globe style={{ width: "46cqw", marginTop: "5cqw" }} />
        <p aria-label={`${config.partner1} & ${config.partner2}`} className="[overflow-wrap:anywhere]" style={{ marginTop: "5cqw" }}>
          <span className="block" style={nameStyle}>
            {config.partner1}
          </span>
          <span className="block" style={{ ...script, fontSize: "12cqw", lineHeight: 1.05 }}>
            en
          </span>
          <span className="block" style={nameStyle}>
            {config.partner2}
          </span>
        </p>
        <Stamp waves top={stampNames(config.partner1, config.partner2)} bottom={date} style={{ width: "48cqw", marginTop: "5cqw", rotate: "-5deg", opacity: 0.8 }} />
      </div>

      {/* Onderste deel: het strookje dat je afscheurt */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-center px-[9cqw] text-center" style={{ height: `${100 - SPLIT}%`, ...half(false) }}>
        <span className="inline-flex" style={{ ...caps(3, 0.22), padding: "3.4cqw 8cqw", background: col("buttonBackground"), color: col("buttonText"), borderRadius: "var(--inv-radius)" }}>
          Tik om in te stappen
        </span>
        <Barcode seed={`${config.partner1}${config.partner2}`} style={{ width: "100%", height: "12cqw", marginTop: "7cqw" }} />
        <p style={{ ...body, fontSize: "3cqw", letterSpacing: "0.2em", marginTop: "3cqw", opacity: 0.7 }}>{[date, config.city].filter(Boolean).join("  ·  ").toUpperCase()}</p>
      </div>

      {/* Scheurlijn met het vliegtuigje dat eroverheen vliegt */}
      <div aria-hidden="true" className="absolute inset-x-0 z-[3] -translate-y-1/2" style={{ top: `${SPLIT}%`, opacity: opening ? 0 : 1, transition: `opacity 200ms ease ${opening ? "660ms" : "0ms"}` }}>
        <Perforation />
      </div>
      <Plane
        className="absolute z-[4] -translate-y-1/2"
        style={{
          top: `${SPLIT}%`,
          left: opening ? "112%" : "7cqw",
          width: "10cqw",
          rotate: "90deg",
          color: col("text"),
          transition: `left 760ms cubic-bezier(.45,0,.55,1)`,
        }}
      />
      <TapArea opening={opening} onOpen={onOpen} />
    </div>
  );
}
