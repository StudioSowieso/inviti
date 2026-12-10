"use client";

import type { CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { OpenButton } from "./open-button";
import { AddressEyebrow, fitScale, useAddress } from "./address";

/**
 * Envelop voor het thema "lago": een bosgroene envelop over het hele scherm, met zijvouwen, een puntige klep,
 * een crème bies en een zegel met de initialen. Bij het openen verdwijnt het zegel, klapt de klep omhoog
 * (met een gestreepte voering aan de binnenkant) en schuift de envelop omlaag.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;

const FLAP = 50; // hoogte van de klep in % van het scherm
const EASE = "cubic-bezier(.65,0,.3,1)";

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

export function LagoEnvelope({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const nameSize = `${(11.5 * fitScale(to, 6.2)).toFixed(1)}cqw`;
  const base = col("envelope");
  const paper = col("background");
  const hair = "color-mix(in srgb, var(--inv-background) 45%, transparent)";
  const initials = [config.partner1, config.partner2].map((n) => n.trim().charAt(0).toUpperCase()).filter(Boolean);
  const shade = (pct: number, mix: "white" | "black") => `color-mix(in srgb, ${base} ${pct}%, ${mix})`;
  const name: CSSProperties = { ...heading, fontSize: nameSize, lineHeight: 1 };

  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ perspective: "1600px", containerType: "size", pointerEvents: opening ? "none" : "auto" }}>
      <div
        className="absolute inset-0"
        style={{ transform: opening ? "translateY(165%)" : "none", transition: `transform 750ms ${EASE} ${opening ? "750ms" : "0ms"}` }}
      >
        {/* Achterkant */}
        <div className="absolute inset-0" style={{ background: shade(70, "black") }} />

        {/* Zijvouwen en onderklep, elk met een eigen tint en een zachte schaduw */}
        {[
          { clip: `polygon(0 0, 50% ${FLAP}%, 0 100%)`, bg: `linear-gradient(90deg, ${shade(94, "white")}, ${shade(90, "black")})` },
          { clip: `polygon(100% 0, 50% ${FLAP}%, 100% 100%)`, bg: `linear-gradient(270deg, ${shade(94, "white")}, ${shade(86, "black")})` },
          { clip: `polygon(0 100%, 50% ${FLAP - 3}%, 100% 100%)`, bg: `linear-gradient(0deg, ${shade(94, "black")}, ${shade(90, "white")})` },
        ].map((f, i) => (
          <div key={i} className="absolute inset-0" style={{ filter: "drop-shadow(0 0 6px rgb(0 0 0 / .35))" }}>
            <div className="absolute inset-0" style={{ clipPath: f.clip, background: f.bg }} />
          </div>
        ))}

        {/* Namen en knop op de voorkant */}
        <div
          className="pointer-events-none absolute inset-x-0 z-[2] flex flex-col items-center px-6 text-center"
          style={{ top: `${FLAP + 13}%`, color: paper, opacity: opening ? 0 : 1, transition: "opacity 300ms ease" }}
        >
          <AddressEyebrow style={{ marginBottom: "3cqw" }}>{to.eyebrow}</AddressEyebrow>
          <p className="uppercase [overflow-wrap:anywhere]" style={name}>
            {to.first}
          </p>
          {to.second && (
            <>
              <p style={{ ...script, fontSize: "8cqw", lineHeight: 1 }}>en</p>
              <p className="uppercase [overflow-wrap:anywhere]" style={name}>
                {to.second}
              </p>
            </>
          )}
          <OpenButton background={paper} color={col("footerBackground")} style={{ marginTop: "6cqw" }} />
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
          {/* buitenkant van de klep, met een crème bies langs de rand */}
          <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", filter: "drop-shadow(0 6px 8px rgb(0 0 0 / .35))" }}>
            <div
              className="absolute inset-0"
              style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: `linear-gradient(180deg, ${shade(86, "white")}, ${base})` }}
            />
            <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" style={{ stroke: hair }}>
              <path d="M0 0 L50 100 L100 0" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              <path d="M7 0 L50 86 L93 0" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          {/* binnenkant van de klep: gestreepte voering */}
          <div
            className="absolute inset-0"
            style={{
              transform: "rotateX(180deg)",
              backfaceVisibility: "hidden",
              clipPath: "polygon(0 100%, 100% 100%, 50% 0)",
              backgroundImage: `repeating-linear-gradient(90deg, ${base} 0, ${base} 6cqw, ${paper} 6cqw, ${paper} 12cqw)`,
            }}
          />
        </div>

        {/* Zegel met de initialen op de punt van de klep */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 z-[4] flex items-center justify-center gap-1 rounded-full whitespace-nowrap"
          style={{
            ...heading,
            top: `${FLAP}%`,
            width: "23cqw",
            height: "23cqw",
            marginLeft: "-11.5cqw",
            marginTop: "-11.5cqw",
            fontSize: "6.4cqw",
            background: paper,
            color: col("footerBackground"),
            boxShadow: `inset 0 0 0 1.2cqw ${paper}, inset 0 0 0 1.5cqw ${col("footerBackground")}, 0 2cqw 4cqw rgb(0 0 0 / .35)`,
            opacity: opening ? 0 : 1,
            transform: opening ? "scale(1.4)" : "none",
            transition: "opacity 300ms ease, transform 400ms ease",
          }}
        >
          {initials.map((letter, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <span style={{ ...script, fontSize: "5cqw" }}>&amp;</span>}
              {letter}
            </span>
          ))}
        </div>
      </div>

      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
