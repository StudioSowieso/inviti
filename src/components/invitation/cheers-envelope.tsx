"use client";

import type { CSSProperties } from "react";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { OpenButton } from "./open-button";
import { fitScale, joinNames, useAddress, type Address } from "./address";
import { formatDateDots } from "@/lib/invitation/format";
import { Heart } from "./cheers-art";

/**
 * Envelop voor het thema "cheers" (Lang leve): een zachtroze envelop over het hele scherm met een licht golvende klep,
 * een dunne oranje golflijn, een hartzegel en de namen in stiftletters op een ovale
 * sticker met schulprand. Bij het openen springt het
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

/** Eenheid van de sticker: meeschalend met de breedte, op lage en brede schermen begrensd door de hoogte. */
const u = (n: number) => `calc(${n} * var(--u))`;

/** Ovaal met schulprand (viewBox 0 0 100 84): gelijke boogjes rondom. */
const STICKER = (() => {
  const [cx, cy, rx, ry, bumps] = [50, 42, 47, 39, 30];
  const fine = Array.from({ length: 721 }, (_, i) => {
    const a = (i / 720) * Math.PI * 2 - Math.PI / 2;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
  const lengths = fine.reduce<number[]>((all, [x, y], i) => [...all, i ? all[i - 1] + Math.hypot(x - fine[i - 1][0], y - fine[i - 1][1]) : 0], []);
  const total = lengths[lengths.length - 1];
  const points = Array.from({ length: bumps + 1 }, (_, k) => fine[lengths.findIndex((l) => l >= (k / bumps) * total - 1e-6)]);
  return points.reduce((d, [x, y], k) => {
    if (!k) return `M${x.toFixed(2)} ${y.toFixed(2)}`;
    const r = (Math.hypot(x - points[k - 1][0], y - points[k - 1][1]) * 0.6).toFixed(2);
    return `${d}A${r} ${r} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`;
  }, "") + "Z";
})();

/** Ovale sticker met schulprand, een oranje en een roze stippelring en de namen onder elkaar met een hartje ertussen. */
function NameSticker({ to, date }: { to: Address; date: string }) {
  const size = 14.5 * fitScale(to, 7);
  const small = { ...slab, color: col("text"), letterSpacing: "0.2em", fontWeight: 600 } satisfies CSSProperties;
  return (
    <div className="relative -rotate-[2.5deg]" style={{ width: u(86), aspectRatio: "100 / 84" }}>
      <svg aria-hidden="true" viewBox="0 0 100 84" className="absolute inset-0 h-full w-full overflow-visible" style={{ filter: "drop-shadow(0 6px 8px rgb(90 30 50 / .28))" }}>
        <path d={STICKER} fill="var(--inv-background)" />
        <ellipse cx="50" cy="42" rx="43" ry="35" fill="none" stroke="var(--inv-surfaceAlt)" strokeWidth="1.1" />
        <ellipse cx="50" cy="42" rx="40.4" ry="32.4" fill="none" stroke="var(--inv-accent)" strokeWidth="0.7" strokeDasharray="0.1 2.1" strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ padding: `0 ${u(11)}` }}>
        <p className="uppercase" style={{ ...small, fontSize: u(to.personal ? 3.1 : 2.5), lineHeight: 1.5, maxWidth: u(to.personal ? 52 : 40) }}>
          {to.personal ? to.eyebrow : "Jullie zijn uitgenodigd"}
        </p>
        <p aria-label={joinNames(to)} className="[overflow-wrap:anywhere]" style={{ ...marker, color: col("accent"), fontSize: u(size), lineHeight: 0.98, marginTop: u(1.6) }}>
          <span className="block">{to.first}</span>
          {to.second && (
            <>
              <span className="flex items-center justify-center" style={{ gap: u(2), height: u(6.4) }}>
                <span style={{ width: u(9), height: 1.5, borderRadius: 2, background: col("surfaceAlt") }} />
                <Heart style={{ width: u(5), color: col("surfaceAlt") }} />
                <span style={{ width: u(9), height: 1.5, borderRadius: 2, background: col("surfaceAlt") }} />
              </span>
              <span className="block">{to.second}</span>
            </>
          )}
        </p>
        {date && (
          <p style={{ ...small, fontSize: u(2.7), marginTop: u(2.6) }}>{date}</p>
        )}
      </div>
    </div>
  );
}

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

        {/* Sticker met de namen */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[3%] z-[2] flex flex-col items-center justify-evenly text-center"
          style={{ top: `calc(${FLAP - 2}% + ${u(9)})`, "--u": "min(1cqw, 0.5cqh)", ...fade } as CSSProperties}
        >
          <NameSticker to={to} date={formatDateDots(config.date)} />
          <OpenButton background={ink} color={col("background")} />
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
            width: "min(16cqw, 8cqh)",
            height: "min(16cqw, 8cqh)",
            marginLeft: "calc(min(16cqw, 8cqh) / -2)",
            marginTop: "calc(min(16cqw, 8cqh) / -2)",
            background: col("surfaceAlt"),
            boxShadow: `0 0 0 min(1cqw, 0.5cqh) ${col("background")}, 0 6px 12px rgb(90 30 50 / .22)`,
            opacity: opening ? 0 : 1,
            transform: opening ? "scale(1.5) rotate(20deg)" : "rotate(-8deg)",
            transition: "opacity 300ms ease, transform 400ms ease",
          }}
        >
          <Heart className="w-1/2" style={{ color: col("background") }} />
        </div>
      </div>

      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
