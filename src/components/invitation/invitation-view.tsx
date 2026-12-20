"use client";

import { rich } from "./rich-text";
import { HERO_PLACEHOLDER, LOCATION_PLACEHOLDER, resolvePhoto, STORY_PLACEHOLDER } from "@/lib/invitation/placeholders";
import { BlockImage, LocationPhoto, TextCta } from "./block-extras";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { InvHeading } from "./inv-title";
import { fontStack, googleFontsHref, themeFonts, scriptFontFor } from "@/lib/invitation/fonts";
import {
  formatDateLong,
  photoIsBw,
  blockKey,
  formatDateUpper,
  mapsHref,
  monogram,
  targetTimestamp,
  nameScale,
} from "@/lib/invitation/format";
import type {
  Block,
  BlockType,
  InvitationConfig,
  InvitationTheme,
  ThemeColors,
} from "@/lib/invitation/types";
import { BourgBlockSection } from "./bourgondisch";
import { BourgEnvelope } from "./bourgondisch-envelope";
import { BourgStripes } from "./bourgondisch-art";
import { BurgBlockSection } from "./burgundy";
import { LandgoedBlockSection } from "./landgoed";
import { LagoBlockSection } from "./lago";
import { LagoEnvelope } from "./lago-envelope";
import { IllustratedBlockSection } from "./illustrated";
import { IllustratedEnvelope } from "./illustrated-envelope";
import { GrootsBlockSection } from "./groots";
import { GrootsEnvelope } from "./groots-envelope";
import { KlaproosBlockSection } from "./klaproos";
import { KlaproosEnvelope } from "./klaproos-envelope";
import { CheersBlockSection } from "./cheers";
import { CheersEnvelope } from "./cheers-envelope";
import { GroovyBlockSection } from "./groovy";
import { GroovyEnvelope } from "./groovy-envelope";
import { AuroraBlockSection } from "./aurora";
import { AuroraEnvelope } from "./aurora-envelope";
import { MandarijnBlockSection } from "./mandarijn";
import { MandarijnEnvelope } from "./mandarijn-envelope";
import { StijlvolBlockSection } from "./stijlvol";
import { StijlvolEnvelope } from "./stijlvol-envelope";
import { ZwartwitBlockSection } from "./zwartwit";
import { ZwartwitEnvelope } from "./zwartwit-envelope";
import { TerraBlockSection } from "./terra";
import { TerraEnvelope } from "./terra-envelope";
import { ReisBlockSection } from "./reis";
import { ReisEnvelope } from "./reis-envelope";
import { WinterBlockSection } from "./winter";
import { WinterEnvelope } from "./winter-envelope";
import { LandgoedEnvelope } from "./landgoed-envelope";
import { BurgEnvelope } from "./burgundy-envelope";
import { LeafBlockSection } from "./leaf";
import { ModernBlockSection } from "./modern";
import { StoryImg } from "./story-photo";
import { ClassicEnvelope } from "./classic-envelope";
import { LEMON_STRIPES, LemonBlockSection } from "./lemon";
import { LeafEnvelope } from "./leaf-envelope";
import { LemonEnvelope } from "./lemon-envelope";
import { SWEET_STRIPES, SweetBlockSection } from "./sweet";
import { SweetEnvelope } from "./sweet-envelope";
import { ModernEnvelope } from "./modern-envelope";
import { FlowersBlockSection } from "./flowers";
import { SunsetBlockSection } from "./sunset";
import { SunsetEnvelope } from "./sunset-envelope";
import { FlowersEnvelope } from "./flowers-envelope";
import { NatureBlockSection, PAPER_NOISE } from "./nature";
import { NatureEnvelope } from "./nature-envelope";
import { REVEAL_MS, RevealOverlay } from "./reveal";
import { GuestProvider, type InvitedGuest } from "./address";

const RADIUS = { pill: "999px", rounded: "0.9rem", square: "0.15rem" } as const;

const CHAPTER_LABEL: Partial<Record<BlockType, string>> = {
  hero: "Welkom",
  story: "Ons verhaal",
  program: "Programma",
  location: "Locatie",
  dresscode: "Dresscode",
  rsvp: "RSVP",
};

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;

/** Rand-knop met pijltje van het klassieke thema. */
function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-5 inline-flex items-center gap-1.5 border px-4 py-2 text-[0.58rem]"
      style={{ borderColor: col("text"), borderRadius: "var(--inv-radius)" }}
    >
      {children}
      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M7 17 17 7M8 7h9v9" />
      </svg>
    </a>
  );
}

function HeroDate({ date, city }: { date: string; city: string }) {
  const d = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("nl-NL", { timeZone: "UTC", ...o }).format(d);
  const cells = [fmt({ day: "numeric" }), fmt({ month: "long" }), fmt({ year: "numeric" })];
  return (
    <div className="mt-9">
      <div className="grid grid-cols-3 border-y" style={{ borderColor: col("line") }}>
        {cells.map((c, i) => (
          <div
            key={i}
            className="flex min-h-[3.75rem] items-center justify-center px-1 py-3"
            style={i > 0 ? { borderLeft: `1px solid ${col("line")}` } : undefined}
          >
            <p className={`leading-none whitespace-nowrap ${i === 0 ? "text-[2.2rem]" : "text-[1.15rem]"}`} style={heading}>
              {c}
            </p>
          </div>
        ))}
      </div>
      {city && (
        <p className="mt-3 text-[0.58rem] tracking-[0.18em] uppercase" style={{ color: col("muted") }}>
          {city}
        </p>
      )}
    </div>
  );
}

export type Stage = "closed" | "opening" | "open";

export type InvitationViewProps = {
  config: InvitationConfig;
  theme: InvitationTheme;
  /** In de configurator tonen we direct de inhoud; de animatie speel je af met replayKey. */
  startOpen?: boolean;
  replayKey?: number;
  /** Elke verhoging speelt de animatie af als de uitnodiging op het beginscherm staat. */
  playKey?: number;
  /** Verhogen toont meteen de inhoud, zonder de animatie af te spelen. */
  openKey?: number;
  /** Meldt of de uitnodiging op het beginscherm (closed), aan het openen of open is. */
  onStageChange?: (stage: Stage) => void;
  /** Scrollt naar dit blok (bijvoorbeeld het blok dat je net bewerkt). */
  focusBlock?: string | null;
  /** Alleen op de gastpagina: wordt aangeroepen als een gast op de RSVP-knop tikt. */
  onRsvp?: () => void;
  /** Alleen in de editor: toont ook een afbeeldingsblok waar nog geen foto in zit. */
  showEmptyImages?: boolean;
  /** Extra inhoud in de stijl van het thema, vlak voor de afsluiting (de cadeaus van de wensenlijst). */
  extra?: ReactNode;
  /** Alleen bij een persoonlijke link: de genodigde die op de envelop of doorkijk staat. */
  guest?: InvitedGuest | null;
  className?: string;
};

export function InvitationView({
  config,
  theme,
  startOpen = false,
  replayKey = 0,
  playKey = 0,
  openKey = 0,
  onStageChange,
  focusBlock = null,
  onRsvp,
  showEmptyImages = false,
  extra,
  guest = null,
  className = "",
}: InvitationViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasAnimation = config.animation !== "none";
  const [stage, setStage] = useState<Stage>(hasAnimation && !startOpen ? "closed" : "open");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handledReplay = useRef(replayKey);
  const handledPlay = useRef(playKey);
  const handledOpen = useRef(openKey);

  const cssVars = useMemo(() => {
    const vars: Record<string, string> = {
      "--inv-heading": fontStack(theme.headingFont),
      "--inv-body": fontStack(theme.bodyFont),
      "--inv-script": fontStack(scriptFontFor(theme)),
      "--inv-radius": RADIUS[theme.buttonShape],
    };
    for (const [k, v] of Object.entries(theme.colors)) vars[`--inv-${k}`] = v;
    return vars as CSSProperties;
  }, [theme]);

  useEffect(() => {
    if (!hasAnimation) setStage("open");
  }, [hasAnimation]);

  useEffect(() => {
    if (replayKey !== handledReplay.current) {
      handledReplay.current = replayKey;
      if (hasAnimation) {
        if (timer.current) clearTimeout(timer.current);
        setStage("closed");
        scrollRef.current?.scrollTo({ top: 0 });
      }
    }
  }, [replayKey, hasAnimation]);

  useEffect(() => {
    if (openKey !== handledOpen.current) {
      handledOpen.current = openKey;
      if (timer.current) clearTimeout(timer.current);
      setStage("open");
    }
  }, [openKey]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function openReveal() {
    if (stage !== "closed") return;
    setStage("opening");
    timer.current = setTimeout(() => setStage("open"), config.animation === "reveal" ? REVEAL_MS : 1500);
  }

  useEffect(() => {
    onStageChange?.(stage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  useEffect(() => {
    if (playKey !== handledPlay.current) {
      handledPlay.current = playKey;
      openReveal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playKey]);

  // ---------- Hoofdstuknavigatie ----------
  const chapters = useMemo(
    () =>
      config.blocks
        .filter((b) => b.enabled && (b.type === "text" || CHAPTER_LABEL[b.type]))
        .map((b) => ({
          key: blockKey(b),
          label:
            b.type === "text"
              ? b.title.trim() || "Tekst"
              : b.type === "story" && config.kind === "after_wedding"
                ? "Terugblik"
                : (CHAPTER_LABEL[b.type] as string),
        })),
    [config.blocks, config.kind],
  );
  const [active, setActive] = useState<string>("hero");
  const [navOpen, setNavOpen] = useState(false);

  const sectionTop = useCallback((key: string) => {
    const el = scrollRef.current?.querySelector<HTMLElement>(`[data-block="${key}"]`);
    return el ? el.offsetTop : null;
  }, []);

  const updateActive = useCallback(() => {
    const el = scrollRef.current;
    if (!el || chapters.length === 0) return;
    const y = el.scrollTop + el.clientHeight * 0.35;
    let current = chapters[0].key;
    for (const ch of chapters) {
      const top = sectionTop(ch.key);
      if (top !== null && top <= y) current = ch.key;
    }
    setActive(current);
  }, [chapters, sectionTop]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateActive);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    updateActive();
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [updateActive, config.blocks]);

  function goTo(key: string) {
    const top = sectionTop(key);
    if (top !== null) scrollRef.current?.scrollTo({ top, behavior: "smooth" });
    setNavOpen(false);
  }

  useEffect(() => {
    if (!focusBlock || stage !== "open") return;
    const top = sectionTop(focusBlock);
    if (top !== null) scrollRef.current?.scrollTo({ top, behavior: "smooth" });
  }, [focusBlock, stage, sectionTop]);

  const isShown = (b: Block) => b.enabled && (b.type !== "image" || showEmptyImages || !!b.photo);
  const visibleBlocksKey = config.blocks.filter(isShown).map(blockKey).join("|");
  // Zacht binnenkomen: elk blok verschijnt (opacity + licht omhoog) zodra het in beeld scrolt. De CSS staat in
  // globals.css en staat uit bij "minder beweging". Zonder IntersectionObserver blijft alles gewoon zichtbaar.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("inv-in");
          io.unobserve(e.target);
        }
      },
      { root, threshold: 0.1, rootMargin: "0px 0px -4% 0px" },
    );
    root.querySelectorAll<HTMLElement>("[data-block]").forEach((el) => {
      el.classList.add("inv-appear");
      if (!el.classList.contains("inv-in")) io.observe(el);
    });
    return () => io.disconnect();
  }, [visibleBlocksKey, theme.style]);

  // Footer: vanuit een afgeronde boog (zoals op de landingspagina) naar een rechte onderrand terwijl je naar beneden scrolt.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const footer = root.querySelector<HTMLElement>('[data-block="footer"]');
      if (!footer) return;
      const rr = root.getBoundingClientRect();
      const fr = footer.getBoundingClientRect();
      const start = rr.height * 0.98;
      let end = Math.max(rr.height - fr.height, rr.height * 0.2);
      if (start - end < 80) end = start - 80;
      const p = Math.min(1, Math.max(0, (start - (fr.top - rr.top)) / (start - end)));
      if (p >= 0.995) {
        footer.style.clipPath = "";
        return;
      }
      const q = 1 - p;
      const e = (p * p * (3 - 2 * p)); // zachte ease
      const k = 1 - e;
      footer.style.clipPath = `inset(${(16 * k).toFixed(2)}% ${(20 * k).toFixed(2)}% 0% ${(20 * k).toFixed(2)}% round ${(999 * k * (q > 0 ? 1 : 0)).toFixed(0)}px ${(999 * k).toFixed(0)}px 0px 0px)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    root.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      root.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      const f = root.querySelector<HTMLElement>('[data-block="footer"]');
      if (f) f.style.clipPath = "";
    };
  }, [visibleBlocksKey, theme.style, stage]);

  const fontsHref = googleFontsHref(...themeFonts(theme));
  const activeLabel = chapters.find((c) => c.key === active)?.label ?? "Welkom";
  const leaf = theme.style === "leaf";
  const modern = theme.style === "modern";
  const sweet = theme.style === "sweet";
  const lemon = theme.style === "lemon";
  const flowers = theme.style === "flowers";
  const sunset = theme.style === "sunset";
  const bourg = theme.style === "bourgondisch";
  const burg = theme.style === "burgundy";
  const landgoed = theme.style === "landgoed";
  const lago = theme.style === "lago";
  const illustrated = theme.style === "illustrated";
  const groots = theme.style === "groots";
  const klaproos = theme.style === "klaproos";
  const winter = theme.style === "winter";
  const reis = theme.style === "reis";
  const terra = theme.style === "terra";
  const cheers = theme.style === "cheers";
  const zwartwit = theme.style === "zwartwit";
  const stijlvol = theme.style === "stijlvol";
  const mandarijn = theme.style === "mandarijn";
  const aurora = theme.style === "aurora";
  const groovy = theme.style === "groovy";
  // "nature" en "leaf" delen papiertextuur en de bijpassende envelop.
  const textured = theme.style === "nature" || leaf || flowers || sunset;
  // Alle stijlen behalve "classic" laten de navigatiebalk de knopkleuren van het thema volgen.
  const nature = theme.style !== "classic";
  const visibleBlocks = config.blocks.filter(isShown);
  // De navigatiebalk volgt in "nature" de knopkleuren van het thema in plaats van donkerbruin.
  const navBg = nature ? "color-mix(in srgb, var(--inv-buttonBackground) 94%, transparent)" : "rgb(58 55 51 / 0.92)";
  const navMenuBg = nature ? "color-mix(in srgb, var(--inv-buttonBackground) 97%, black)" : "rgb(58 55 51 / 0.96)";
  const navText = nature ? col("buttonText") : "#f4f0ea";

  return (
    <div
      className={`relative isolate overflow-hidden ${className}`}
      style={{ ...cssVars, background: col("background"), color: col("text"), fontFamily: "var(--inv-body)" }}
    >
      <link rel="stylesheet" href={fontsHref} precedence="inviti-fonts" />

      {/* Elk thema tekent zijn eigen RSVP-knop; we vangen de klik hier op één plek op. */}
      <div
        ref={scrollRef}
        onClick={(e) => {
          if (onRsvp && (e.target as Element).closest('[data-block="rsvp"] button')) onRsvp();
        }}
        className="relative h-full overflow-y-auto overscroll-contain"
      >
        <div className="relative flow-root">
          {sweet && <div aria-hidden="true" className="absolute inset-0" style={SWEET_STRIPES} />}
          {lemon && <div aria-hidden="true" className="absolute inset-0" style={LEMON_STRIPES} />}
          {bourg && <BourgStripes className="absolute inset-0 h-full w-full" />}
          {visibleBlocks.map((raw, i) => {
            // Blokken met een voorbeeldfoto (hero, Ons verhaal, locatie) tonen die zolang er niets is gekozen; bewust verwijderd = geen foto.
            const b =
              raw.type === "hero"
                ? { ...raw, photo: resolvePhoto(raw.photo, HERO_PLACEHOLDER) }
                : raw.type === "story"
                  ? { ...raw, photo: resolvePhoto(raw.photo, STORY_PLACEHOLDER) }
                  : raw.type === "location"
                    ? { ...raw, photo: resolvePhoto(raw.photo, LOCATION_PLACEHOLDER) }
                    : raw;
            const section = groovy ? (
              <GroovyBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : aurora ? (
              <AuroraBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : mandarijn ? (
              <MandarijnBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : stijlvol ? (
              <StijlvolBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : zwartwit ? (
              <ZwartwitBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : cheers ? (
              <CheersBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : terra ? (
              <TerraBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : reis ? (
              <ReisBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : winter ? (
              <WinterBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : klaproos ? (
              <KlaproosBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : groots ? (
              <GrootsBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : illustrated ? (
              <IllustratedBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : lago ? (
              <LagoBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : landgoed ? (
              <LandgoedBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : burg ? (
              <BurgBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : bourg ? (
              <BourgBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : lemon ? (
              <LemonBlockSection key={blockKey(b)} block={b} config={config} />
            ) : sweet ? (
              <SweetBlockSection key={blockKey(b)} block={b} config={config} />
            ) : modern ? (
              <ModernBlockSection key={blockKey(b)} block={b} config={config} />
            ) : sunset ? (
              <SunsetBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : flowers ? (
              <FlowersBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : leaf ? (
              <LeafBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : nature ? (
              <NatureBlockSection key={blockKey(b)} block={b} config={config} index={i} />
            ) : (
              <BlockSection key={blockKey(b)} block={b} config={config} />
            );
            // Foto's in zwart-wit: de wrapper heeft geen eigen vak (display: contents), globals.css maakt de foto's erin grijs.
            const bw = (b.type === "hero" || b.type === "story" || b.type === "location" || b.type === "image") && photoIsBw(b, theme.style);
            const shown =
              b.type === "hero" || b.type === "story" || b.type === "location" || b.type === "image" ? (
                <div key={blockKey(b)} className="contents" data-bw={bw ? "" : undefined}>
                  {section}
                </div>
              ) : (
                section
              );
            if (!extra || b.type !== "footer") return shown;
            return (
              <Fragment key="extra">
                {extra}
                {shown}
              </Fragment>
            );
          })}
          {textured && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10"
              style={{ backgroundImage: PAPER_NOISE, mixBlendMode: "multiply" }}
            />
          )}
        </div>
      </div>

      {stage === "open" && chapters.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 px-4">
          {navOpen && (
            <div
              className="pointer-events-auto mb-2 rounded-2xl p-2 shadow-xl"
              style={{ background: navMenuBg, color: navText }}
              role="menu"
            >
              <p className="px-3 pt-2 pb-1.5 text-[0.55rem] tracking-[0.2em] uppercase opacity-60">
                Ga naar hoofdstuk
              </p>
              {chapters.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  role="menuitem"
                  onClick={() => goTo(c.key)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs"
                  style={{ background: c.key === active ? "rgb(255 255 255 / 0.12)" : undefined }}
                >
                  {c.label}
                  {c.key === active && <span className="text-[0.5rem] tracking-[0.18em] uppercase opacity-70">Actief</span>}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => setNavOpen((o) => !o)}
            aria-expanded={navOpen}
            className="pointer-events-auto flex w-full items-center justify-between rounded-full px-4 py-2.5 text-xs shadow-lg backdrop-blur"
            style={{ background: navBg, color: navText }}
          >
            <span className="flex items-center gap-2">
              <span className="size-1.5 rounded-full" style={{ background: navText }} />
              {activeLabel}
            </span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              {navOpen ? <path d="m6 15 6-6 6 6" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      )}

      <GuestProvider value={guest}>
        {stage !== "open" &&
          (config.animation === "reveal" ? (
            <RevealOverlay theme={theme} config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : groovy ? (
            <GroovyEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : aurora ? (
            <AuroraEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : mandarijn ? (
            <MandarijnEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : stijlvol ? (
            <StijlvolEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : zwartwit ? (
            <ZwartwitEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : cheers ? (
            <CheersEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : terra ? (
            <TerraEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : reis ? (
            <ReisEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : winter ? (
            <WinterEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : klaproos ? (
            <KlaproosEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : groots ? (
            <GrootsEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : illustrated ? (
            <IllustratedEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : lago ? (
            <LagoEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : landgoed ? (
            <LandgoedEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : burg ? (
            <BurgEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : bourg ? (
            <BourgEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : sweet ? (
            <SweetEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : lemon ? (
            <LemonEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : sunset ? (
            <SunsetEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : flowers ? (
            <FlowersEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : leaf ? (
            <LeafEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : modern ? (
            <ModernEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : textured ? (
            <NatureEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ) : (
            <ClassicEnvelope config={config} opening={stage === "opening"} onOpen={openReveal} />
          ))}
      </GuestProvider>
    </div>
  );
}


// ---------- Blokken ----------

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-[0.52rem] tracking-[0.22em] uppercase" style={{ color: col("muted") }}>
      {children}
    </p>
  );
}

function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="text-center">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <InvHeading className="mt-2 text-[1.7rem] leading-[1.1] font-medium" style={heading}>
        {title}
      </InvHeading>
      <span className="mx-auto mt-3 block h-px w-8" style={{ background: col("accent") }} />
    </header>
  );
}

function Photo({ label, ratio }: { label: string; ratio: string }) {
  return (
    <div className="grid w-full place-items-center" style={{ aspectRatio: ratio, background: col("line") }}>
      <div className="flex flex-col items-center gap-2" style={{ color: col("muted") }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="9" cy="10" r="1.6" />
          <path d="m21 16-5-5-9 9" />
        </svg>
        <span className="text-[0.48rem] tracking-[0.18em] uppercase">{label}</span>
      </div>
    </div>
  );
}

function Section({
  type,
  bg,
  children,
  className = "",
}: {
  type: string;
  bg: keyof ThemeColors;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section data-block={type} className={`px-8 py-12 ${className}`} style={{ background: col(bg) }}>
      {children}
    </section>
  );
}

function BlockSection({ block, config }: { block: Block; config: InvitationConfig }) {
  switch (block.type) {
    case "hero":
      return (
        <Section type="hero" bg="background" className="pt-14 pb-10 text-center">
          <Eyebrow>{block.eyebrow}</Eyebrow>

          {/* Namen: groot, verspringend, met een ring om de ampersand */}
          <div className="mt-8" style={heading}>
            <p className="text-left leading-[0.95] font-normal tracking-tight break-words" style={{ fontSize: `${3.4 * nameScale(10, config.partner1, config.partner2)}rem` }}>{config.partner1}</p>
            <div className="my-3 flex items-center gap-3" style={{ color: col("accent") }}>
              <span className="h-px flex-1" style={{ background: "currentColor", opacity: 0.45 }} />
              <span
                className="grid size-11 place-items-center rounded-full border text-[1.7rem] leading-none italic"
                style={{ borderColor: "currentColor" }}
              >
                &amp;
              </span>
            </div>
            <p className="text-right leading-[0.95] font-normal tracking-tight break-words" style={{ fontSize: `${3.4 * nameScale(10, config.partner1, config.partner2)}rem` }}>{config.partner2}</p>
          </div>

          {/* Datum als drie vakken */}
          <HeroDate date={config.date} city={config.city} />

          <p className="mt-8 flex items-center justify-center gap-1.5 text-[0.5rem]" style={{ color: col("muted") }}>
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 4v16m0-16-4 4m4-4 4 4m-4 12-4-4m4 4 4-4" />
            </svg>
            {config.kind ? "Scroll om verder te lezen" : "Scroll om onze uitnodiging te bekijken"}
          </p>
        </Section>
      );

    case "countdown":
      return (
        <Section type="countdown" bg="surfaceAlt">
          <SectionHead eyebrow={block.eyebrow} title={block.title} />
          <Countdown date={config.date} time={config.time} />
        </Section>
      );

    case "story":
      return (
        <Section type="story" bg="background">
          <SectionHead eyebrow={block.eyebrow} title={block.title} />
          <div className="mt-6">
            {block.photo ? (
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "1.46" }}>
                <StoryImg src={block.photo} />
              </div>
            ) : (
              <Photo label="Moment uit ons verhaal" ratio="1.46" />
            )}
          </div>
          <p className="mt-5 text-center text-[0.68rem] leading-relaxed whitespace-pre-line" style={{ color: col("muted") }}>
            {rich(block.text)}
          </p>
        </Section>
      );

    case "image":
      return (
        <Section type={blockKey(block)} bg="surface">
          <BlockImage block={block} />
        </Section>
      );

    case "text":
      return (
        <Section type={blockKey(block)} bg="surface">
          {block.title && <SectionHead eyebrow="" title={block.title} />}
          {block.text && (
            <p className="mt-5 text-center text-[0.68rem] leading-relaxed whitespace-pre-line" style={{ color: col("muted") }}>
              {rich(block.text)}
            </p>
          )}
          <TextCta block={block}>
            {(cta) => (
              <LinkButton href={cta.href}>
                {cta.label}
              </LinkButton>
            )}
          </TextCta>
        </Section>
      );

    case "program":
      return (
        <Section type="program" bg="surface">
          <SectionHead eyebrow={block.eyebrow} title={block.title} />
          <ul className="mt-6">
            {block.items.map((item, i) => (
              <li
                key={i}
                className="grid grid-cols-[3rem_1fr] gap-2 border-b py-3 first:pt-0"
                style={{ borderBottomColor: "color-mix(in srgb, var(--inv-text) 45%, transparent)" }}
              >
                <span className="pt-0.5 text-[0.58rem] font-semibold">{item.time}</span>
                <span>
                  <span className="block text-[0.85rem] leading-tight" style={heading}>
                    {item.title}
                  </span>
                  {item.subtitle && (
                    <span className="mt-0.5 block text-[0.55rem]" style={{ color: col("muted") }}>
                      {item.subtitle}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      );

    case "location": {
      return (
        <Section type="location" bg="background" className="text-center">
          <SectionHead eyebrow={block.eyebrow} title={block.title} />
          <LocationPhoto block={block} className="mt-6" />
          <p className="mt-5 text-[0.68rem] leading-relaxed whitespace-pre-line" style={{ color: col("muted") }}>
            {block.address}
          </p>
          <LinkButton href={mapsHref(block.mapsUrl, block.title, config.city)}>{block.routeLabel || "Bekijk route"}</LinkButton>
        </Section>
      );
    }

    case "dresscode":
      return (
        <Section type="dresscode" bg="surfaceAlt" className="text-center">
          <SectionHead eyebrow={block.eyebrow} title={block.title} />
          <p className="mt-5 text-[0.68rem] leading-relaxed whitespace-pre-line" style={{ color: col("muted") }}>
            {rich(block.text)}
          </p>
          {block.colors.length > 0 && (
            <div className="mt-5 flex justify-center gap-2.5">
              {block.colors.map((c, i) => (
                <span key={i} className="size-5 rounded-full" style={{ background: c }} />
              ))}
            </div>
          )}
        </Section>
      );

    case "rsvp":
      return (
        <Section type="rsvp" bg="background" className="text-center">
          <SectionHead eyebrow={block.eyebrow} title={block.title} />
          <p className="mx-auto mt-5 max-w-[16rem] text-[0.68rem] leading-relaxed whitespace-pre-line" style={{ color: col("muted") }}>
            {rich(block.text)}
          </p>
          <button
            type="button"
            className="mt-6 w-full px-6 py-3.5 text-[0.6rem] font-medium tracking-[0.16em] uppercase"
            style={{ background: col("buttonBackground"), color: col("buttonText"), borderRadius: "var(--inv-radius)" }}
          >
            {block.buttonLabel}
          </button>
        </Section>
      );

    case "footer":
      return (
        <section
          data-block="footer"
          className="px-8 pt-12 pb-24 text-center"
          style={{ background: col("footerBackground"), color: col("footerText") }}
        >
          <p className="text-[1.45rem] italic" style={heading}>
            {[block.closing, `${config.partner1} & ${config.partner2}`].filter(Boolean).join(" ")}
          </p>
          {block.contactEmail && (
            <p className="mt-3 text-[0.58rem] opacity-70">{block.contactLabel || "Vragen? mail naar"} {block.contactEmail}</p>
          )}
          <p className="mt-2 text-[0.52rem] opacity-55">
            {[formatDateLong(config.date), config.city].filter(Boolean).join(" · ")}
          </p>
        </section>
      );
  }
}

// ---------- Aftellen ----------

function Countdown({ date, time }: { date: string; time: string }) {
  const target = useMemo(() => targetTimestamp(date, time), [date, time]);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  let cells: [string, string][] = [
    ["--", "dagen"],
    ["--", "uren"],
    ["--", "min"],
    ["--", "sec"],
  ];
  if (target !== null && now !== null) {
    const diff = Math.max(0, target - now);
    const s = Math.floor(diff / 1000);
    const pad = (n: number) => String(n).padStart(2, "0");
    cells = [
      [String(Math.floor(s / 86400)), "dagen"],
      [pad(Math.floor((s % 86400) / 3600)), "uren"],
      [pad(Math.floor((s % 3600) / 60)), "min"],
      [pad(s % 60), "sec"],
    ];
  }

  return (
    <div className="mt-6 grid grid-cols-4 text-center">
      {cells.map(([value, label]) => (
        <div key={label}>
          <p className="text-[1.5rem] leading-none tabular-nums" style={heading}>
            {value}
          </p>
          <p className="mt-1.5 text-[0.45rem] tracking-[0.16em] uppercase" style={{ color: col("muted") }}>
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}
