"use client";

import { useId, useMemo, type CSSProperties, type ReactNode } from "react";
import { monogram } from "@/lib/invitation/format";
import type { InvitationConfig, InvitationTheme, ThemeColors } from "@/lib/invitation/types";
import { BranchArt, makeBranch } from "./leaf";
import { LAGO_HERO_PHOTO } from "./lago";
import { LandgoedReveal } from "./landgoed-reveal";
import { BourgReveal } from "./bourgondisch-envelope";
import { FlowersReveal } from "./flowers-envelope";
import { LemonReveal } from "./lemon-envelope";
import { SunsetReveal } from "./sunset-envelope";
import { SweetReveal } from "./sweet-envelope";
import { PAPER_NOISE, tearPaths } from "./nature";
import { ReisReveal } from "./reis-envelope";
import { TerraReveal } from "./terra-envelope";
import { BurgundyReveal } from "./burgundy-envelope";
import { OpenButton } from "./open-button";
import { AddressEyebrow, joinNames, useAddress } from "./address";

/**
 * "Doorkijk": de animatie waarmee de uitnodiging opent. Elk thema heeft zijn eigen doorkijk:
 * - Leaf: je gaat door de takken heen.
 * - Nature: gescheurde pagina's gaan open.
 * - Lemon: je gaat door de citroentakken heen.
 * - Flowers: je gaat door de bloemtakken heen.
 * - Sunset: gestapelde kaartjes schuiven naar beide zijkanten.
 * - Sweet: de strepen van het behang schuiven open.
 * - Bourgondisch: het gestreepte papier schuift als gordijnen opzij.
 * - Modern (Strak): wit scherm met een hartje; je zoomt in op het hartje en ziet de uitnodiging.
 * - Terra: een grote boog van banen; je gaat onder de boog door.
 * - Bordeaux: een golvend venster in streepjesbehang; de kersen vallen en je gaat door het venster.
 * - Overige thema's: deuren in de kleuren van het thema slaan open.
 * De echte uitnodiging staat de hele tijd achter de animatie, dus je ziet hem verschijnen.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;

/** Totale duur van de doorkijk; daarna wordt de overlay weggehaald. */
export const REVEAL_MS = 1800;

type RevealProps = { config: InvitationConfig; opening: boolean; onOpen: () => void };

export function RevealOverlay({ theme, ...props }: RevealProps & { theme: InvitationTheme }) {
  if (theme.style === "leaf") return <LeafReveal {...props} />;
  if (theme.style === "nature") return <PagesReveal {...props} />;
  if (theme.style === "sunset") return <SunsetReveal {...props} />;
  if (theme.style === "flowers") return <FlowersReveal {...props} />;
  if (theme.style === "modern") return <HeartReveal {...props} />;
  if (theme.style === "lemon") return <LemonReveal {...props} />;
  if (theme.style === "sweet") return <SweetReveal {...props} />;
  if (theme.style === "bourgondisch") return <BourgReveal {...props} />;
  if (theme.style === "reis") return <ReisReveal {...props} />;
  if (theme.style === "lago") return <GlassReveal {...props} />;
  if (theme.style === "terra") return <TerraReveal {...props} />;
  if (theme.style === "burgundy") return <BurgundyReveal {...props} />;
  if (theme.style === "cheers") return <HeartsReveal {...props} />;
  if (theme.style === "landgoed") return <LandgoedReveal {...props} />;
  return <DoorsReveal {...props} />;
}

function Root({ opening, onOpen, children }: { opening: boolean; onOpen: () => void; children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-30 overflow-hidden" style={{ pointerEvents: opening ? "none" : "auto" }}>
      {children}
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open de uitnodiging"
        className="absolute inset-0 z-[5] cursor-pointer"
        tabIndex={opening ? -1 : 0}
      />
    </div>
  );
}

function OpenHint({
  opening,
  label = "Klik om te openen",
  light = false,
}: {
  opening: boolean;
  label?: string;
  light?: boolean;
}) {
  return (
    <OpenButton opening={opening} label={label} background={light ? col("envelopeCard") : undefined} color={light ? col("text") : undefined} />
  );
}

// ---------- Leaf: door de takken heen ----------

type FoliageSpec = { seed: number; y: number; rot: number; len: number; bow: number; leaves: number; leafLen: number };

function foliage(offset: number, leafLen: number, ys: number[]): FoliageSpec[] {
  return ys.map((y, i) => ({
    seed: offset + i * 7,
    y,
    rot: (i % 2 === 0 ? 1 : -1) * (6 + ((i * 5) % 9)),
    len: 150 + ((i * 17) % 34),
    bow: (i % 2 === 0 ? 1 : -1) * (18 + ((i * 7) % 12)),
    leaves: 11 + (i % 3),
    leafLen: leafLen + ((i * 3) % 7),
  }));
}

const FOLIAGE = {
  nearLeft: foliage(41, 40, [40, 175, 310, 445, 575]),
  nearRight: foliage(141, 40, [100, 235, 370, 505]),
  farLeft: foliage(241, 24, [110, 245, 380, 510]),
  farRight: foliage(341, 24, [45, 180, 315, 450, 585]),
};

function buildFoliage(specs: FoliageSpec[]) {
  return specs.map((s) => ({
    ...s,
    data: makeBranch(s.seed, { len: s.len, bow: s.bow, leaves: s.leaves, leafLen: s.leafLen }),
  }));
}

function FoliageSide({
  side,
  specs,
  depth,
  opening,
}: {
  side: "left" | "right";
  specs: FoliageSpec[];
  depth: "near" | "far";
  opening: boolean;
}) {
  const branches = useMemo(() => buildFoliage(specs), [specs]);
  const near = depth === "near";
  const dir = side === "left" ? -1 : 1;
  const move = near ? 95 : 55;
  const scale = near ? 1.9 : 1.4;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 h-full w-[66%]"
      style={{
        [side]: 0,
        transformOrigin: `${side === "left" ? "0%" : "100%"} 50%`,
        transform: opening ? `translateX(${dir * move}%) scale(${scale}) rotate(${dir * (near ? 5 : 2)}deg)` : "none",
        opacity: opening ? 0 : 1,
        transition: `transform ${near ? 1250 : 1450}ms cubic-bezier(.55,0,.25,1), opacity 480ms ease ${near ? 780 : 950}ms`,
        zIndex: near ? 3 : 2,
      }}
    >
      <svg
        viewBox="0 0 240 620"
        preserveAspectRatio={side === "left" ? "xMinYMid slice" : "xMaxYMid slice"}
        className="h-full w-full"
        style={{
          transform: side === "right" ? "scaleX(-1)" : undefined,
          color: `color-mix(in srgb, var(--inv-accent) ${near ? 78 : 60}%, ${near ? "black" : "white"})`,
          opacity: near ? 1 : 0.75,
        }}
      >
        {branches.map((b) => (
          <g key={b.seed} transform={`translate(-12 ${b.y}) rotate(${b.rot})`}>
            <BranchArt
              data={b.data}
              stemWidth={near ? 1.6 : 1.1}
              leafWidth={near ? 0.9 : 0.7}
              leafFill={near ? 46 : 30}
              oliveSize={6}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

function LeafReveal({ config, opening, onOpen }: RevealProps) {
  const to = useAddress(config);
  return (
    <Root opening={opening} onOpen={onOpen}>
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 45%, color-mix(in srgb, ${col("surface")} 100%, white), ${col("surface")} 70%)`,
          opacity: opening ? 0 : 1,
          transition: `opacity 900ms ease ${opening ? "380ms" : "0ms"}`,
        }}
      />
      <FoliageSide side="left" specs={FOLIAGE.farLeft} depth="far" opening={opening} />
      <FoliageSide side="right" specs={FOLIAGE.farRight} depth="far" opening={opening} />
      <FoliageSide side="left" specs={FOLIAGE.nearLeft} depth="near" opening={opening} />
      <FoliageSide side="right" specs={FOLIAGE.nearRight} depth="near" opening={opening} />
      <div
        className="pointer-events-none absolute inset-0 z-[4] flex flex-col items-center justify-center px-8 text-center"
        style={{
          opacity: opening ? 0 : 1,
          transform: opening ? "scale(1.12)" : "none",
          transition: "opacity 450ms ease, transform 700ms ease",
        }}
      >
        <div
          className="px-12 py-14"
          style={{
            background: `radial-gradient(closest-side, ${col("surface")} 62%, color-mix(in srgb, ${col("surface")} 0%, transparent))`,
          }}
        >
          <p className="text-[0.55rem] tracking-[0.3em] uppercase" style={{ color: col("muted") }}>
            {to.eyebrow}
          </p>
          <p className="mt-3 text-[2.5rem] leading-[1.15] font-medium" style={heading}>
            {to.first}
          </p>
          {to.second && (
            <>
              <p className="text-[1.2rem] italic" style={{ ...heading, color: col("accent") }}>
                &amp;
              </p>
              <p className="text-[2.5rem] leading-[1.15] font-medium" style={heading}>
                {to.second}
              </p>
            </>
          )}
          <div className="mt-6">
            <OpenHint opening={opening} label="Klik om te openen" />
          </div>
        </div>
      </div>
    </Root>
  );
}

// ---------- Nature: gescheurde pagina's ----------

function VerticalTear({ fill, seed, side }: { fill: string; seed: number; side: "left" | "right" }) {
  const { main, rim } = useMemo(() => tearPaths(seed), [seed]);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 400"
      preserveAspectRatio="none"
      className="pointer-events-none absolute top-0 h-full"
      style={{
        width: "1.2rem",
        [side === "left" ? "left" : "right"]: "calc(100% - 1px)",
        transform: side === "right" ? "scaleX(-1)" : undefined,
      }}
    >
      <g transform="translate(28 0) rotate(90)">
        <path d={rim} style={{ fill: `color-mix(in srgb, ${fill} 40%, white)` }} />
        <path d={main} style={{ fill }} />
      </g>
    </svg>
  );
}

function Page({
  side,
  fill,
  seed,
  opening,
  delay,
  travel,
  z,
  width = 51,
  children,
}: {
  side: "left" | "right";
  fill: string;
  seed: number;
  opening: boolean;
  delay: number;
  travel: number;
  z: number;
  width?: number;
  children?: ReactNode;
}) {
  const dir = side === "left" ? -1 : 1;
  return (
    <div
      className="absolute top-0 h-full"
      style={{
        [side]: 0,
        width: `${width}%`,
        zIndex: z,
        backgroundColor: fill,
        backgroundImage: PAPER_NOISE,
        filter: "drop-shadow(0 0 10px rgb(40 36 20 / .22))",
        transformOrigin: `${side === "left" ? "0%" : "100%"} 60%`,
        transform: opening ? `translateX(${dir * travel}%) rotate(${dir * 2.5}deg)` : "none",
        transition: `transform 1150ms cubic-bezier(.6,0,.25,1) ${delay}ms`,
      }}
    >
      <VerticalTear fill={fill} seed={seed} side={side} />
      {children}
    </div>
  );
}

function PagesReveal({ config, opening, onOpen }: RevealProps) {
  const to = useAddress(config);
  const label = (side: "left" | "right") => ({ fill: col(side === "left" ? "surface" : "surface") });
  return (
    <Root opening={opening} onOpen={onOpen}>
      <div
        className="absolute inset-0"
        style={{ opacity: opening ? 0 : 1, transition: `opacity 500ms ease ${opening ? "1250ms" : "0ms"}`, pointerEvents: "none" }}
      >
        <Page side="left" fill={`color-mix(in srgb, ${col("surfaceAlt")} 80%, ${col("surface")})`} seed={11} opening={opening} delay={140} travel={90} z={1} width={52} />
        <Page side="right" fill={`color-mix(in srgb, ${col("surfaceAlt")} 80%, ${col("surface")})`} seed={17} opening={opening} delay={140} travel={90} z={1} width={52} />
        <Page side="left" fill={label("left").fill} seed={5} opening={opening} delay={0} travel={104} z={2} />
        <Page side="right" fill={label("right").fill} seed={9} opening={opening} delay={0} travel={104} z={2} />
        <div
          className="absolute inset-0 z-[3] flex flex-col items-center justify-center px-6 text-center"
          style={{ opacity: opening ? 0 : 1, transition: "opacity 380ms ease" }}
        >
          <p className="text-[0.55rem] tracking-[0.3em] uppercase" style={{ color: col("muted") }}>
            {to.eyebrow}
          </p>
          <div className="mt-3 flex flex-wrap items-baseline justify-center gap-x-2">
            <span className="text-[2.8rem] leading-[1.15]" style={script}>
              {to.first}
            </span>
            {to.second && (
              <>
                <span className="text-[1.3rem] italic" style={{ ...heading, color: col("accent") }}>
                  &amp;
                </span>
                <span className="text-[2.8rem] leading-[1.15]" style={script}>
                  {to.second}
                </span>
              </>
            )}
          </div>
          <div className="mt-7">
            <OpenHint opening={opening} />
          </div>
        </div>
      </div>
    </Root>
  );
}

// ---------- Overige thema's: deuren ----------

function Door({ side, opening }: { side: "left" | "right"; opening: boolean }) {
  const left = side === "left";
  const base = col("envelope");
  const line = `color-mix(in srgb, ${col("accent")} 70%, transparent)`;
  const panel: CSSProperties = {
    position: "absolute",
    left: left ? "11%" : "3.5%",
    right: left ? "3.5%" : "11%",
    border: `1px solid ${line}`,
    boxShadow: `inset 0 0 0 5px color-mix(in srgb, ${base} 92%, black), inset 0 2px 10px rgb(0 0 0 / .14)`,
    background: `linear-gradient(${left ? "100deg" : "260deg"}, color-mix(in srgb, ${base} 94%, white), color-mix(in srgb, ${base} 92%, black))`,
  };
  return (
    <div
      className="absolute top-0 h-full w-1/2"
      style={{
        [side]: 0,
        transformOrigin: left ? "0% 50%" : "100% 50%",
        transform: opening ? `rotateY(${left ? -96 : 96}deg)` : "rotateY(0deg)",
        transition: "transform 1250ms cubic-bezier(.62,0,.22,1)",
        background: `linear-gradient(${left ? "90deg" : "270deg"}, color-mix(in srgb, ${base} 88%, black), ${base} 40%, color-mix(in srgb, ${base} 94%, white))`,
        boxShadow: "inset 0 0 40px rgb(0 0 0 / .18)",
        backfaceVisibility: "hidden",
      }}
    >
      {/* Boogpaneel boven, twee vlakken eronder; samen vormen de deuren één boog. */}
      <div
        style={{
          ...panel,
          top: "6%",
          height: "50%",
          [left ? "borderTopLeftRadius" : "borderTopRightRadius"]: "100% 22%",
        }}
      />
      <div style={{ ...panel, top: "60%", height: "15%" }} />
      <div style={{ ...panel, top: "78%", height: "16%" }} />
      <span
        aria-hidden="true"
        className="absolute size-[1.15rem] rounded-full"
        style={{
          top: "56%",
          [left ? "right" : "left"]: "5%",
          background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${col("accent")} 40%, white), ${col("accent")} 60%, color-mix(in srgb, ${col("accent")} 70%, black))`,
          boxShadow: "0 2px 5px rgb(0 0 0 / .35)",
        }}
      />
    </div>
  );
}

function DoorsReveal({ config, opening, onOpen }: RevealProps) {
  const to = useAddress(config);
  const short = monogram(config.partner1, config.partner2);
  return (
    <Root opening={opening} onOpen={onOpen}>
      <div className="absolute inset-0" style={{ perspective: "1400px", pointerEvents: "none" }}>
        <div
          className="absolute inset-0"
          style={{ opacity: opening ? 0 : 1, transition: `opacity 350ms ease ${opening ? "1200ms" : "0ms"}` }}
        >
          <Door side="left" opening={opening} />
          <Door side="right" opening={opening} />
        </div>
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 z-[4] flex flex-col items-center"
        style={{ top: "30%", opacity: opening ? 0 : 1, transition: "opacity 300ms ease" }}
      >
        <span
          className="grid size-[4.4rem] place-items-center rounded-full text-[1.3rem] leading-none whitespace-nowrap"
          style={{
            background: col("envelopeCard"),
            color: col("text"),
            boxShadow: `0 0 0 3px ${col("accent")}, 0 8px 20px -6px rgb(0 0 0 / .4)`,
            ...heading,
          }}
        >
          {short}
        </span>
        <div
          className="mt-4 max-w-[82%] px-5 py-3 text-center"
          style={{ background: col("envelopeCard"), color: col("text"), borderRadius: "min(var(--inv-radius), 1.4rem)", boxShadow: "0 10px 22px -12px rgb(0 0 0 / .45)" }}
        >
          <p className="text-[0.55rem] tracking-[0.28em] uppercase">{to.eyebrow}</p>
          <p className="mt-1 text-[1.35rem] leading-tight text-balance [overflow-wrap:anywhere]" style={heading}>
            {joinNames(to)}
          </p>
        </div>
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 z-[4] flex justify-center"
        style={{ bottom: "13%" }}
      >
        <OpenHint opening={opening} light />
      </div>
    </Root>
  );
}

// ---------- Modern: wit scherm met een hartje waar je in zoomt ----------

/** Hartvorm van 24 × 24 met het middelpunt op (12, 12). */
const HEART = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

/** Dezelfde hartvorm, 1,1 keer vergroot en rond (0, 0) gecentreerd, voor het gat in het witte vlak. */
const HEART_CENTERED = "M0.00 10.29L-1.59 8.83C-7.26 3.70 -11.00 0.31 -11.00 -3.85C-11.00 -7.24 -8.34 -9.90 -4.95 -9.90C-3.04 -9.90 -1.20 -9.01 0.00 -7.60C1.20 -9.01 3.04 -9.90 4.95 -9.90C8.34 -9.90 11.00 -7.24 11.00 -3.85C11.00 0.31 7.26 3.70 1.59 8.84L0.00 10.29Z";

function HeartReveal({ config, opening, onOpen }: RevealProps) {
  const to = useAddress(config);
  // Het scherm in de achtergrondkleur van het thema heeft een hartvormig gat; het gat en het gekleurde hartje zoomen exact gelijk,
  // zodat je in het hartje inzoomt en de uitnodiging erachter te voorschijn komt.
  const zoom: CSSProperties = {
    transform: opening ? "scale(26)" : "scale(1)",
    transition: "transform 1500ms cubic-bezier(.7,0,.3,1)",
  };
  const heart = "scale(1.1) translate(-12 -12)";
  return (
    <Root opening={opening} onOpen={onOpen}>
      <svg aria-hidden="true" viewBox="0 0 100 160" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full">
        <g transform="translate(50 74)">
          <g style={zoom}>
            {/* Vlak met een hartvormig gat (evenodd) */}
            <path d={`M-400 -400H400V400H-400Z ${HEART_CENTERED}`} fill="var(--inv-background)" fillRule="evenodd" />
          </g>
          <g style={{ ...zoom, opacity: opening ? 0 : 1, transitionProperty: "transform, opacity", transitionDuration: "1500ms, 450ms", transitionTimingFunction: "cubic-bezier(.7,0,.3,1), ease" }}>
            <path d={HEART} fill="var(--inv-accent)" transform={heart} />
          </g>
        </g>
      </svg>
      <div
        className="pointer-events-none absolute inset-x-0 z-[4] px-8 text-center"
        style={{ bottom: "calc(54% + 4.5rem)", color: "var(--inv-text)", opacity: opening ? 0 : 1, transition: "opacity 300ms ease" }}
      >
        <AddressEyebrow>{to.eyebrow}</AddressEyebrow>
        <p className="mt-2 text-[1.6rem] leading-tight text-balance uppercase [overflow-wrap:anywhere]" style={heading}>
          {joinNames(to)}
        </p>
      </div>
      <div className="pointer-events-none absolute inset-x-0 z-[4] flex justify-center" style={{ top: "calc(46% + 4.5rem)" }}>
        <OpenHint opening={opening} label="Klik om te openen" />
      </div>
    </Root>
  );
}

// ---------- Lago: de beginfoto achter matglas ----------

/** De foto van de beginpagina achter matglas. Na een tik lost het glas op en gaat de foto over in de uitnodiging. */
function GlassReveal({ config, opening, onOpen }: RevealProps) {
  const to = useAddress(config);
  const hero = config.blocks.find((b) => b.type === "hero");
  const photo = (hero?.type === "hero" && hero.photo) || LAGO_HERO_PHOTO;
  const clear: CSSProperties = { opacity: opening ? 0 : 1, transition: "opacity 900ms ease" };
  return (
    <Root opening={opening} onOpen={onOpen}>
      <div
        className="absolute inset-0"
        style={{ background: "var(--inv-footerBackground)", opacity: opening ? 0 : 1, transition: `opacity 650ms ease ${opening ? "1100ms" : "0ms"}` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        {/* Matglas over de hele foto */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            ...clear,
            backdropFilter: "blur(14px) saturate(1.2)",
            WebkitBackdropFilter: "blur(14px) saturate(1.2)",
            background:
              "linear-gradient(135deg, rgb(255 255 255 / .22), rgb(255 255 255 / .04) 40%, rgb(255 255 255 / .14) 62%, rgb(255 255 255 / .03)), color-mix(in srgb, var(--inv-footerBackground) 32%, transparent)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-7" style={{ ...clear, transitionDuration: "450ms" }}>
          <div
            className="w-full max-w-[18rem] px-6 py-9 text-center text-white"
            style={{
              background: "rgb(255 255 255 / .14)",
              border: "1px solid rgb(255 255 255 / .45)",
              borderRadius: "1.25rem",
              boxShadow: "inset 0 1px 0 rgb(255 255 255 / .35), 0 18px 40px rgb(0 0 0 / .25)",
              textShadow: "0 1px 8px rgb(0 0 0 / .35)",
            }}
          >
            <AddressEyebrow>{to.eyebrow}</AddressEyebrow>
            <p className="mt-3 text-[2rem] leading-tight text-balance uppercase [overflow-wrap:anywhere]" style={heading}>
              {joinNames(to)}
            </p>
            <div className="mt-6" style={{ textShadow: "none" }}>
              <OpenHint opening={opening} light />
            </div>
          </div>
        </div>
      </div>
    </Root>
  );
}

// ---------- Lang leve: een zee van beige hartjes ----------

const beige = (pct: number) => `color-mix(in srgb, #b8946a ${pct}%, var(--inv-background))`;

/** Hartjes in een verspringend raster over het hele scherm (viewBox 100 x 180), met een vaste variatie in maat, stand en tint. */
const SEA = Array.from({ length: 13 }, (_, row) =>
  Array.from({ length: 8 }, (_, c) => {
    const n = row * 8 + c;
    const x = c * 15 - 4 + (row % 2) * 7.5 + (((n * 7) % 5) - 2) * 0.8;
    const y = row * 15 - 1 + (((n * 11) % 5) - 2) * 0.9;
    const dx = x - 50;
    const dy = y - 92;
    const dist = Math.hypot(dx, dy) || 1;
    return {
      x,
      y,
      // elk hartje schuift vanuit het midden naar buiten, tot voorbij de rand
      tx: Math.round((dx / dist) * 120),
      ty: Math.round((dy / dist) * 150),
      delay: Math.round(Math.min(260, dist * 2.4)),
      size: 0.68 + ((n * 13) % 7) * 0.055,
      turn: ((n * 37) % 47) - 23,
      shade: [34, 48, 62, 41, 55][(n * 3) % 5],
    };
  }),
).flat();

/**
 * Het scherm ligt vol beige hartjes rond één groot hart. Na een tik schuiven de hartjes aan de kant en zoom je
 * door het grote hart heen de uitnodiging in.
 */
function HeartsReveal({ config, opening, onOpen }: RevealProps) {
  const to = useAddress(config);
  const zoom: CSSProperties = {
    transform: opening ? "scale(24)" : "scale(1)",
    transition: `transform 1400ms cubic-bezier(.75,0,.3,1) ${opening ? "350ms" : "0ms"}`,
  };
  const fade: CSSProperties = { opacity: opening ? 0 : 1, transition: "opacity 300ms ease" };
  return (
    <Root opening={opening} onOpen={onOpen}>
      <svg aria-hidden="true" viewBox="0 0 100 180" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full">
        {/* Papier met een hartvormige opening in het midden */}
        <g transform="translate(50 92)">
          <g style={zoom}>
            <path d={`M-400 -400H400V400H-400Z ${HEART_CENTERED}`} transform="scale(1.7)" fillRule="evenodd" style={{ fill: beige(14) }} />
          </g>
        </g>
        {SEA.map((h, i) => (
          <g
            key={i}
            style={{
              transform: opening ? `translate(${h.tx}px, ${h.ty}px)` : "translate(0px, 0px)",
              transition: `transform 950ms cubic-bezier(.55,0,.3,1) ${opening ? h.delay : 0}ms`,
            }}
          >
            <path d={HEART} transform={`translate(${h.x} ${h.y}) rotate(${h.turn}) scale(${h.size}) translate(-12 -12)`} style={{ fill: beige(h.shade) }} />
          </g>
        ))}
        {/* Het grote hart: vult eerst de opening en vervaagt zodra je erdoorheen gaat */}
        <g transform="translate(50 92)">
          <g style={zoom}>
            <g style={{ opacity: opening ? 0 : 1, transition: `opacity 450ms ease ${opening ? "350ms" : "0ms"}` }}>
              <path d={HEART_CENTERED} transform="scale(1.7)" style={{ fill: "var(--inv-accent)", stroke: "var(--inv-background)", strokeWidth: 0.9 }} />
            </g>
          </g>
        </g>
      </svg>
      <div className="pointer-events-none absolute inset-x-0 top-[11%] z-[4] flex justify-center px-7" style={fade}>
        <div
          className="max-w-[18rem] px-6 py-4 text-center"
          style={{ background: "var(--inv-background)", borderRadius: "1.25rem", boxShadow: "0 12px 26px -14px rgb(70 45 20 / .45)" }}
        >
          <AddressEyebrow style={{ color: "var(--inv-text)" }}>{to.eyebrow}</AddressEyebrow>
          <p className="mt-1.5 text-[2rem] leading-[1.05] text-balance [overflow-wrap:anywhere]" style={{ ...heading, color: "var(--inv-accent)" }}>
            {joinNames(to)}
          </p>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-[13%] z-[4] flex justify-center">
        <OpenHint opening={opening} label="Klik om te openen" />
      </div>
    </Root>
  );
}
