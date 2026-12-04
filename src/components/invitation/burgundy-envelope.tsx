"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { formatDateDots, formatDateLong, monogram, nameScale } from "@/lib/invitation/format";
import type { InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { BurgStripes, Cherries, WAVY, WavyCard } from "./burgundy-art";
import { PAPER_NOISE } from "./nature";
import { OpenButton } from "./open-button";
import { useAddress } from "./address";

/**
 * Animatie voor het thema "burgundy": een bordeaux envelop met zijflappen, een klep met parelrand en een
 * lakzegel met initialen, een adresetiket met golvende rand en een postzegel met kersen en poststempel.
 * Bij openen breekt het zegel, klapt de klep open (gestreepte voering), komt de kaart omhoog en schuift
 * alles omlaag, waarna de uitnodiging zichtbaar is.
 * De doorkijk (BurgundyReveal, onderaan) is een golvend venster in streepjesbehang met hangende kersen.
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

// ---------- Doorkijk: door het golvende venster, tussen de kersen door ----------

/** Meet het scherm, zodat het venster, de kersen en de zoom op elk formaat kloppen. */
function useSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => el.clientWidth && setSize({ w: el.clientWidth, h: el.clientHeight });
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, size };
}

/** Kersen die bij het openen uit het venster opspringen: richting (x, y in venstereenheden), maat, draai, vertraging. */
const POP = [
  [-52, -46, 15, -50, 0], [48, -58, 12, 40, 40], [-24, -74, 10, 25, 110], [20, -40, 17, -20, 70], [-60, -8, 11, 70, 130],
  [60, -14, 14, -65, 20], [-40, -30, 9, -15, 190], [36, -80, 9, 55, 150], [2, -64, 13, 10, 220], [-8, -28, 8, -75, 90],
];

const KEYFRAMES = `
@keyframes burg-sway { from { transform: rotate(-3.5deg) } to { transform: rotate(3.5deg) } }
@keyframes burg-pop {
  0% { opacity: 0; transform: translate(-50%, -50%) scale(.3) }
  12% { opacity: 1 }
  45% { opacity: 1; transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y))) rotate(var(--r)) scale(1) }
  100% { opacity: 0; transform: translate(calc(-50% + var(--x) * 1.5), calc(-50% + var(--y) + 55cqh)) rotate(calc(var(--r) * 3)) scale(1) }
}
@media (prefers-reduced-motion: reduce) { .burg-sway { animation: none !important } }
`;

/** Een paar kersen aan een lang steeltje vanaf de bovenrand; ze wiegen zacht en vallen bij het openen. */
function Hanging({ x, bottom, width, opening, delay, seconds }: { x: number; bottom: number; width: number; opening: boolean; delay: number; seconds: number }) {
  const height = (width * 90) / 80;
  const top = bottom - height;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 z-[3]"
      style={{
        left: x - width * 0.675,
        width,
        transform: opening ? `translateY(140cqh) rotate(${delay ? 38 : -34}deg)` : "none",
        transition: `transform 950ms cubic-bezier(.45,-.25,.8,.5) ${opening ? delay : 0}ms`,
      }}
    >
      <div className="burg-sway" style={{ paddingTop: top, transformOrigin: "67.5% 0", animation: `burg-sway ${seconds}s ease-in-out infinite alternate` }}>
        <span className="absolute top-0 -translate-x-1/2" style={{ left: "67.5%", width: 5, height: top + height * 0.09, background: col("surface"), borderRadius: 3 }} />
        <span className="absolute top-0 -translate-x-1/2" style={{ left: "67.5%", width: 2, height: top + height * 0.09, background: col("footerBackground") }} />
        <Cherries className="relative block" style={{ width, height, filter: "drop-shadow(0 8px 8px rgb(40 5 12 / .3))" }} />
      </div>
    </div>
  );
}

export function BurgundyReveal({ config, opening, onOpen }: Props) {
  const to = useAddress(config);
  const { ref, size } = useSize();
  const id = useId().replace(/:/g, "");
  const date = formatDateDots(config.date);

  let scene: ReactNode = <BurgStripes className="absolute inset-0" />;
  if (size) {
    const { w, h } = size;
    const W = Math.min(w * 0.82, h * 0.5);
    const H = Math.min(h * 0.6, W * 1.36);
    const cx = w / 2;
    const cy = h * 0.555;
    const left = cx - W / 2;
    const top = cy - H / 2;
    const n = (v: number) => v * (W / 100);
    // Ver genoeg inzoomen dat het venster ook de hoeken van het scherm voorbij is.
    const scale = 1.3 * Math.max(w / (0.9 * W), (2 * Math.max(cy, h - cy)) / (0.9 * H));
    const place = `translate(${left} ${top}) scale(${W / 100} ${H / 100})`;
    const zoom: CSSProperties = {
      transformOrigin: `${cx}px ${cy}px`,
      transform: opening ? `scale(${scale})` : "none",
      transition: `transform 1400ms cubic-bezier(.68,0,.28,1) ${opening ? 200 : 0}ms`,
    };
    const fade: CSSProperties = { opacity: opening ? 0 : 1, transition: "opacity 260ms ease" };
    const longest = nameScale(9, to.first, to.second ?? "");

    scene = (
      <>
        <svg aria-hidden="true" width={w} height={h} className="pointer-events-none absolute inset-0 overflow-visible">
          <defs>
            <pattern id={`bs${id}`} width={(w * 2) / 13} height={h} patternUnits="userSpaceOnUse">
              <rect width={(w * 2) / 13} height={h} style={{ fill: col("background") }} />
              <rect width={w / 13 + 0.5} height={h} style={{ fill: col("text") }} />
            </pattern>
            <mask id={`bm${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
              <rect width={w} height={h} fill="white" />
              <path d={WAVY} transform={place} fill="black" />
            </mask>
          </defs>
          {/* Streepjesbehang met een golvend venster erin; samen komen ze op je af. */}
          <g style={zoom}>
            <g mask={`url(#bm${id})`}>
              <rect width={w} height={h} fill={`url(#bs${id})`} />
              <path d={WAVY} transform={place} fill="none" stroke="rgb(40 5 12 / .22)" strokeWidth={22} vectorEffect="non-scaling-stroke" />
            </g>
            <path d={WAVY} transform={place} style={{ fill: col("surface"), fillOpacity: opening ? 0 : 1, transition: `fill-opacity 550ms ease ${opening ? 220 : 0}ms` }} />
            <path d={WAVY} transform={place} fill="none" style={{ stroke: col("background") }} strokeWidth={11} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <path d={WAVY} transform={place} fill="none" style={{ stroke: col("surface") }} strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </g>
        </svg>

        <div className="pointer-events-none absolute z-[2] flex flex-col items-center justify-center text-center" style={{ left, top, width: W, height: H, color: col("text"), padding: `${n(14)}px ${n(9)}px ${n(8)}px`, ...fade }}>
          <p style={{ ...script, fontSize: n(9.5), lineHeight: 1 }}>{to.eyebrow}</p>
          <p className="uppercase [overflow-wrap:anywhere]" style={{ ...heading, fontSize: n(13 * longest), lineHeight: 1.04, marginTop: n(5) }}>
            <span className="block">{to.first}</span>
            {to.second && (
              <>
                <span className="block normal-case" style={{ ...script, fontSize: n(11.5), lineHeight: 1.05 }}>
                  &amp;
                </span>
                <span className="block">{to.second}</span>
              </>
            )}
          </p>
          {date && (
            <p style={{ ...mono, fontSize: n(3.6), letterSpacing: "0.14em", fontWeight: 700, marginTop: n(5) }}>{date}</p>
          )}
          <OpenButton opening={opening} style={{ marginTop: n(8) }} />
        </div>

        <Hanging x={left + W * 0.07} bottom={top + H * 0.17} width={n(34)} opening={opening} delay={0} seconds={3.1} />
        <Hanging x={left + W * 0.97} bottom={top + H * 0.04} width={n(26)} opening={opening} delay={110} seconds={2.5} />

        {POP.map(([x, y, s, r, delay], i) => (
          <div
            key={i}
            aria-hidden="true"
            className="pointer-events-none absolute z-[4]"
            style={
              {
                left: cx,
                top: cy,
                width: n(s),
                opacity: 0,
                "--x": `${n(x)}px`,
                "--y": `${n(y)}px`,
                "--r": `${r}deg`,
                animation: opening ? `burg-pop 1300ms cubic-bezier(.25,.6,.5,1) ${delay}ms both` : "none",
              } as CSSProperties
            }
          >
            <Cherries className="block w-full" />
          </div>
        ))}
      </>
    );
  }

  return (
    <div ref={ref} className="absolute inset-0 z-30 overflow-hidden" style={{ containerType: "size", pointerEvents: opening ? "none" : "auto" }}>
      <style>{KEYFRAMES}</style>
      <div className="absolute inset-0" style={{ opacity: opening ? 0 : 1, transition: `opacity 280ms ease ${opening ? 1460 : 0}ms` }}>
        {scene}
      </div>
      <button type="button" onClick={onOpen} aria-label="Open de uitnodiging" className="absolute inset-0 z-[6] cursor-pointer" tabIndex={opening ? -1 : 0} />
    </div>
  );
}
