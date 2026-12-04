"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { formatDateDots, formatDateLong, monogram, nameScale } from "@/lib/invitation/format";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { BurgStripes, Cherries, WavyCard } from "./burgundy-art";
import { PAPER_NOISE } from "./nature";
import { OpenButton } from "./open-button";
import { useAddress } from "./address";

/**
 * Animatie voor het thema "burgundy": een bordeaux envelop met zijflappen, een klep met parelrand en een
 * lakzegel met initialen, een adresetiket met golvende rand en een postzegel met kersen en poststempel.
 * Bij openen breekt het zegel, klapt de klep open (gestreepte voering), komt de kaart omhoog en schuift
 * alles omlaag, waarna de uitnodiging zichtbaar is.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;
const mono = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;

/** Eenheid: meeschalend met de breedte, op lage en brede schermen begrensd door de hoogte. */
const u = (n: number) => `calc(${n} * var(--u))`;
const FLAP = 46; // hoogte van de klep in % van het scherm
const EASE = "cubic-bezier(.6,0,.2,1)";

const shade = (pct: number, to: "white" | "black") => `color-mix(in srgb, ${col("envelope")} ${pct}%, ${to})`;
const cream = (pct: number) => `color-mix(in srgb, ${col("envelopeCard")} ${pct}%, transparent)`;

type Props = { config: InvitationConfig; opening: boolean; onOpen: () => void };

/** Vlak over het hele (ouder)element met eigen coördinaten van 0 tot 100; lijnen houden hun dikte. */
function Stretch({ children, className = "absolute inset-0" }: { children: ReactNode; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={`pointer-events-none h-full w-full overflow-visible ${className}`}>
      {children}
    </svg>
  );
}

const line = { fill: "none", vectorEffect: "non-scaling-stroke" } as const;

/** Voorzak van de envelop: twee zijflappen en een onderflap, elk met hun eigen schaduw en vouwrand. */
function Pocket() {
  const v = FLAP - 2;
  return (
    <div aria-hidden="true" className="absolute inset-0 z-[3]">
      <div className="absolute inset-0" style={{ clipPath: `polygon(0 0, 50% ${v}%, 100% 0, 100% 100%, 0 100%)` }}>
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${shade(94, "white")}, ${shade(86, "black")})`, backgroundImage: PAPER_NOISE, backgroundColor: col("envelope") }} />
        <div className="absolute inset-0" style={{ clipPath: `polygon(0 0, 50% ${v}%, 54% 66%, 0 100%)`, background: "linear-gradient(90deg, rgb(255 255 255 / .09), transparent 55%)" }} />
        <div className="absolute inset-0" style={{ clipPath: `polygon(100% 0, 50% ${v}%, 46% 66%, 100% 100%)`, background: "linear-gradient(270deg, rgb(0 0 0 / .2), transparent 60%)" }} />
        <div className="absolute inset-0" style={{ filter: "drop-shadow(0 -4px 7px rgb(0 0 0 / .32))" }}>
          <div className="absolute inset-0" style={{ clipPath: "polygon(0 100%, 50% 58%, 100% 100%)", background: `linear-gradient(180deg, ${shade(88, "white")}, ${shade(90, "black")})` }} />
        </div>
        <Stretch>
          <path d={`M0 0L54 66M100 0L46 66`} {...line} stroke={cream(14)} strokeWidth={1} />
          <path d="M0 100L50 58L100 100" {...line} stroke={cream(34)} strokeWidth={1} />
          <path d="M5 100L50 62L95 100" {...line} stroke={cream(30)} strokeWidth={2.5} strokeDasharray="0 8" strokeLinecap="round" />
        </Stretch>
      </div>
      <Stretch>
        <path d={`M0 0L50 ${v}L100 0`} {...line} stroke={cream(40)} strokeWidth={1.2} />
      </Stretch>
    </div>
  );
}

/** Buitenkant van de klep: fijne krijtstreep, dubbele sierlijn en een parelrand langs de schuine zijden. */
function FlapFront() {
  return (
    <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>
      <div
        className="absolute inset-0"
        style={{
          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
          backgroundColor: col("envelope"),
          backgroundImage: `repeating-linear-gradient(90deg, ${cream(7)} 0 1px, transparent 1px ${u(3.2)}), linear-gradient(180deg, ${shade(86, "white")}, ${col("envelope")} 85%)`,
        }}
      />
      <Stretch>
        <path d="M0 0L50 100L100 0" {...line} stroke={cream(55)} strokeWidth={1.4} />
        <path d="M4.5 0L50 91L95.5 0" {...line} stroke={cream(85)} strokeWidth={4} strokeDasharray="0 9" strokeLinecap="round" />
        <path d="M9 0L50 82L91 0" {...line} stroke={cream(45)} strokeWidth={1} />
        <path d="M11 0L50 78L89 0" {...line} stroke={cream(28)} strokeWidth={1} />
      </Stretch>
    </div>
  );
}

/** Onregelmatige rand van gestolde lak (viewBox 100x100). */
const WAX = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r = 45 + 2.6 * Math.sin(a * 5 + 0.6) + 1.7 * Math.sin(a * 9 + 2) + 0.9 * Math.sin(a * 14);
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
})();

function SealFace({ initials }: { initials: string }) {
  const wax = col("envelopeCard");
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
        <path d={WAX} style={{ fill: `color-mix(in srgb, ${wax} 90%, ${col("envelope")})` }} />
        <circle cx="50" cy="50" r="35" style={{ fill: wax, stroke: `color-mix(in srgb, ${wax} 68%, ${col("envelope")})` }} strokeWidth="2" />
        <circle cx="50" cy="50" r="29" fill="none" style={{ stroke: col("envelope") }} strokeWidth="0.8" strokeDasharray="0.2 3.4" strokeLinecap="round" />
        <path d="M22 36C27 24 38 17 50 17" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" opacity=".8" />
      </svg>
      <span
        className="absolute inset-0 grid place-items-center whitespace-nowrap"
        style={{ ...script, color: col("envelope"), fontSize: u(/[HJMNW]/.test(initials) ? 4.2 : 5.2), lineHeight: 1, textShadow: "0 1px 0 rgb(255 255 255 / .9)", paddingTop: u(0.8), paddingRight: u(0.6) }}
      >
        {initials}
      </span>
    </>
  );
}

/** Het zegel breekt bij openen in twee helften. */
function Seal({ initials, opening }: { initials: string; opening: boolean }) {
  const half = (left: boolean): CSSProperties => ({
    clipPath: left
      ? "polygon(-10% -10%, 53% -10%, 45% 22%, 56% 41%, 44% 60%, 54% 80%, 48% 110%, -10% 110%)"
      : "polygon(53% -10%, 110% -10%, 110% 110%, 48% 110%, 54% 80%, 44% 60%, 56% 41%, 45% 22%)",
    transform: opening ? `translate(${left ? -42 : 42}%, 18%) rotate(${left ? -18 : 18}deg)` : "none",
    opacity: opening ? 0 : 1,
    transition: `transform 380ms cubic-bezier(.3,.6,.4,1), opacity 260ms ease ${opening ? "150ms" : "0ms"}`,
  });
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 z-[6] -translate-x-1/2 -translate-y-1/2"
      style={{ top: `${FLAP}%`, width: u(23), height: u(23) }}
    >
      {[true, false].map((left) => (
        <div key={String(left)} className="absolute inset-0" style={half(left)}>
          <div className="absolute inset-0" style={{ filter: "drop-shadow(0 4px 5px rgb(0 0 0 / .42))" }}>
            <SealFace initials={initials} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Postzegel met kartelrand en kersen, met een rond poststempel en golflijnen erover. */
function Stamp({ date }: { date: string }) {
  const mask = `burg-teeth${useId().replace(/:/g, "")}`;
  const dots = date.replace(/ /g, "").replace(/\d{2}(\d{2})$/, "$1");
  const teeth = (n: number) => Array.from({ length: n + 1 }, (_, i) => (i / n) * 100);
  return (
    <div aria-hidden="true" className="absolute" style={{ right: u(-4), top: u(-8), width: u(19), height: u(23), transform: "rotate(7deg)" }}>
      <svg viewBox="0 0 100 120" className="absolute inset-0 h-full w-full overflow-visible" style={{ filter: "drop-shadow(0 3px 3px rgb(0 0 0 / .3))" }}>
        <mask id={mask}>
          <rect width="100" height="120" fill="white" />
          {teeth(8).map((x) => [0, 120].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4.6" fill="black" />))}
          {teeth(10).map((y) => [0, 100].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y * 1.2} r="4.6" fill="black" />))}
        </mask>
        <g mask={`url(#${mask})`}>
          <rect width="100" height="120" style={{ fill: col("surface") }} />
          <rect x="11" y="11" width="78" height="98" style={{ fill: col("background") }} />
        </g>
      </svg>
      <Cherries className="absolute" style={{ left: "21%", top: "15%", width: "58%" }} />
      <p className="absolute inset-x-0 text-center uppercase" style={{ ...mono, bottom: "13%", color: col("text"), fontSize: u(2.1), letterSpacing: "0.12em", fontWeight: 700 }}>
        amour
      </p>
      <svg viewBox="0 0 160 100" className="absolute overflow-visible" style={{ width: "155%", left: "-106%", top: "36%", transform: "rotate(-16deg)", color: col("text"), opacity: 0.62 }}>
        <g fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="55" cy="50" r="40" />
          <circle cx="55" cy="50" r="33" strokeWidth="1" />
          <path d="M92 34q9-7 18 0t18 0t18 0M96 48q9-7 18 0t18 0t18 0M92 62q9-7 18 0t18 0t18 0" />
        </g>
        <text x="55" y="46" textAnchor="middle" fill="currentColor" style={{ ...mono, fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>
          SAVE THE
        </text>
        <text x="55" y="62" textAnchor="middle" fill="currentColor" style={{ ...mono, fontSize: dots ? 11 : 13, fontWeight: 700 }}>
          {dots || "DATE"}
        </text>
      </svg>
    </div>
  );
}

export function BurgEnvelope({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const initials = monogram(config.partner1, config.partner2, "·");
  const longest = nameScale(9, to.first, to.second ?? "");
  const date = formatDateLong(config.date);
  const at = (ms: number) => (opening ? `${ms}ms` : "0ms");
  const fade: CSSProperties = { opacity: opening ? 0 : 1, transition: "opacity 260ms ease" };

  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ perspective: "1600px", containerType: "size", pointerEvents: opening ? "none" : "auto" }}>
      <div
        className="absolute inset-0"
        style={
          {
            "--u": "min(1cqw, 0.48cqh)",
            transform: opening ? "translateY(165%)" : "none",
            transition: `transform 560ms cubic-bezier(.55,0,.75,.4) ${at(940)}`,
          } as CSSProperties
        }
      >
        {/* Binnenkant: gestreepte voering */}
        <BurgStripes className="absolute inset-0" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgb(0 0 0 / .05), rgb(0 0 0 / .3))" }} />

        {/* De kaart in de envelop komt bij het openen omhoog */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[9%] z-[2]"
          style={{ top: "11%", height: "62%", transform: opening ? "translateY(-12%)" : "none", transition: `transform 520ms ${EASE} ${at(520)}`, filter: "drop-shadow(0 -6px 12px rgb(0 0 0 / .25))" }}
        >
          <WavyCard className="h-full [&>div]:h-full">
            <div className="flex h-full flex-col items-center text-center" style={{ color: col("text"), paddingTop: u(4.5) }}>
              <Cherries style={{ width: u(10), height: u(11.25) }} />
              <p style={{ ...script, fontSize: u(6.4), lineHeight: 1.1, marginTop: u(1.5) }}>Wij gaan trouwen</p>
              <p className="uppercase" style={{ ...heading, fontSize: u(5.4 * nameScale(14, `${config.partner1} & ${config.partner2}`)), lineHeight: 1.15, marginTop: u(1.5) }}>
                {config.partner1} &amp; {config.partner2}
              </p>
              {date && (
                <p className="uppercase" style={{ ...mono, fontSize: u(2.4), letterSpacing: "0.14em", fontWeight: 700, marginTop: u(2) }}>
                  {date}
                </p>
              )}
            </div>
          </WavyCard>
        </div>

        <Pocket />

        {/* Adresetiket met postzegel */}
        <div className="absolute inset-x-0 z-[4] flex flex-col items-center" style={{ top: `calc(${FLAP}% + ${u(13)})`, ...fade }}>
          <div className="relative text-center" style={{ width: u(76), transform: "rotate(-1.2deg)", filter: "drop-shadow(0 10px 14px rgb(0 0 0 / .35))" }}>
            <WavyCard>
              <div style={{ color: col("text"), padding: `${u(15)} ${u(7)} ${u(5.5)}` }}>
                <p style={{ ...script, fontSize: u(7.4), lineHeight: 1 }}>{to.eyebrow}</p>
                <p className="uppercase [overflow-wrap:anywhere]" style={{ ...heading, fontSize: u(9.2 * longest), lineHeight: 1.06, marginTop: u(2.4) }}>
                  <span className="block">{to.first}</span>
                  {to.second && (
                    <>
                      <span className="block normal-case" style={{ ...script, fontSize: u(6.4), lineHeight: 1 }}>
                        &amp;
                      </span>
                      <span className="block">{to.second}</span>
                    </>
                  )}
                </p>
                <div className="flex items-center justify-center" style={{ gap: u(2), marginTop: u(2.6) }}>
                  <span style={{ height: 1, width: u(14), background: col("text"), opacity: 0.45 }} />
                  <span style={{ fontSize: u(3) }}>♥</span>
                  <span style={{ height: 1, width: u(14), background: col("text"), opacity: 0.45 }} />
                </div>
                {date && (
                  <p className="uppercase" style={{ ...mono, fontSize: u(2.6), letterSpacing: "0.14em", fontWeight: 700, marginTop: u(2) }}>
                    {formatDateDots(config.date)}
                  </p>
                )}
              </div>
            </WavyCard>
            <Stamp date={formatDateDots(config.date)} />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 z-[4] flex justify-center" style={{ bottom: "4.5%" }}>
          <OpenButton opening={opening} background={col("envelopeCard")} color={col("envelope")} />
        </div>

        {/* Klep */}
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: `${FLAP}%`,
            transformStyle: "preserve-3d",
            transformOrigin: "top",
            transform: opening ? "rotateX(180deg)" : "rotateX(0deg)",
            zIndex: opening ? 1 : 5,
            transition: `transform 620ms ${EASE} ${at(180)}, z-index 0s linear ${at(470)}`,
          }}
        >
          <div className="absolute inset-0" style={{ filter: "drop-shadow(0 7px 9px rgb(0 0 0 / .34))", backfaceVisibility: "hidden" }}>
            <FlapFront />
            <p
              className="absolute inset-x-0 text-center uppercase"
              style={{ ...mono, top: "13%", color: col("envelopeCard"), fontSize: u(2.7), letterSpacing: "0.32em", ...fade }}
            >
              Met liefde verzonden
            </p>
          </div>
          {/* binnenkant van de klep: gestreepte voering */}
          <div className="absolute inset-0" style={{ transform: "rotateX(180deg)", backfaceVisibility: "hidden", clipPath: "polygon(0 100%, 100% 100%, 50% 0)" }}>
            <BurgStripes className="absolute inset-0" />
          </div>
        </div>

        <Seal initials={initials} opening={opening} />
      </div>

      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[7] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
