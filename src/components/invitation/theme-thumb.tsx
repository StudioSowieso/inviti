import type { CSSProperties } from "react";
import { fontStack, googleFontsHref, themeFonts, scriptFontFor } from "@/lib/invitation/fonts";
import type { InvitationTheme } from "@/lib/invitation/types";
import { Branch, BranchPair, HeroBranch } from "./leaf";
import { CornerSprigs } from "./flowers";
import { BourgStripes, Doodle, WOBBLE } from "./bourgondisch-art";
import { BurgStripes, WavyCard } from "./burgundy-art";
import { Vine } from "./landgoed-art";
import { Bottle, Bow, Coupe, River, Sparkle } from "./illustrated-art";
import { Poppy, PoppyStem } from "./klaproos-art";
import { FirBranch } from "./winter-art";
import { Globe, Stamp } from "./reis-art";
import { ArchStripes } from "./terra-art";
import { Heart, WavyPhoto } from "./cheers-art";
import { MonoPhoto, Tape } from "./zwartwit-art";
import { ArchPhoto } from "./stijlvol-art";
import { STRIPES } from "./mandarijn-art";
import { AuroraField } from "./aurora-art";
import { WavyCard as GroovyCard } from "./groovy-art";
import { Perforation, Ticket } from "./reis";
import { Paperclip } from "./sunset";
import { LemonBranch } from "./lemon";
import { NaturePhoto, SprigDivider, TornEdge } from "./nature";

/** Kleine vooruitblik van een thema: kleuren, lettertypes, knopvorm en (bij "nature") decor. */
/** Alle thumbnails krijgen dezelfde hoogte; wat niet past wordt aan de onderkant afgesneden. */
export function ThemeThumb({ theme }: { theme: InvitationTheme }) {
  return (
    <div className="h-56 overflow-hidden rounded-xl [&>div]:h-full">
      <ThemeThumbInner theme={theme} />
    </div>
  );
}

function ThemeThumbInner({ theme }: { theme: InvitationTheme }) {
  const c = theme.colors;
  const radius = theme.buttonShape === "pill" ? "999px" : theme.buttonShape === "rounded" ? "0.6rem" : "0.1rem";

  if (theme.style === "reis") {
    // Zelfde opbouw als het beginscherm: een ticket met wereldbol, namen en een poststempel
    const nm = { fontFamily: fontStack(theme.headingFont), fontSize: "9.6cqw", lineHeight: 1.1, letterSpacing: "0.05em" } as CSSProperties;
    const small = { fontFamily: fontStack(theme.bodyFont), fontSize: "3cqw", letterSpacing: "0.3em" } as CSSProperties;
    const vars = Object.fromEntries(Object.entries(c).map(([k, v]) => [`--inv-${k}`, v]));
    return (
      <div className="relative overflow-hidden rounded-xl" style={{ ...vars, background: c.footerBackground, color: c.text, containerType: "inline-size", "--inv-body": fontStack(theme.bodyFont) } as CSSProperties}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div style={{ padding: "5cqw 11cqw 0", aspectRatio: "100 / 112" }}>
          <Ticket style={{ paddingTop: "4cqw", paddingBottom: "40cqw" }}>
            <p className="uppercase" style={small}>Huwelijksticket</p>
            <Perforation />
            <Globe className="mx-auto" style={{ width: "23cqw", color: c.text }} />
            <p className="uppercase" style={{ ...nm, marginTop: "3cqw" }}>Emma</p>
            <p style={{ fontFamily: fontStack(theme.scriptFont), fontSize: "8cqw", lineHeight: 1 }}>en</p>
            <p className="uppercase" style={nm}>Finn</p>
            <Stamp waves top="Emma & Finn" bottom="12.09.2027" className="mx-auto" style={{ width: "36cqw", marginTop: "1cqw", rotate: "-5deg", opacity: 0.8 }} />
          </Ticket>
        </div>
      </div>
    );
  }

  if (theme.style === "zwartwit") {
    // Zelfde opbouw als het beginscherm: kleine hoofdletters, een zwart-wit foto met de namen in handschrift eroverheen en de datum
    const vars = Object.fromEntries(Object.entries(c).map(([k, v]) => [`--inv-${k}`, v]));
    const sc = { fontFamily: fontStack(scriptFontFor(theme)), color: c.accent, lineHeight: 0.95 } as CSSProperties;
    const hd = { fontFamily: fontStack(theme.headingFont), color: c.accent, lineHeight: 0.98, textTransform: "uppercase" } as CSSProperties;
    const small = { fontFamily: fontStack(theme.bodyFont), letterSpacing: "0.26em", textTransform: "uppercase" } as CSSProperties;
    return (
      <div className="relative overflow-hidden rounded-xl" style={{ ...vars, background: c.background, color: c.text, containerType: "inline-size" } as CSSProperties}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="relative" style={{ aspectRatio: "100 / 112", padding: "7cqw 9cqw 0" }}>
          <p style={{ ...small, fontSize: "2.6cqw" }}>Wij gaan trouwen</p>
          <div className="relative" style={{ marginTop: "31cqw" }}>
            <MonoPhoto src="/images/lago-hero.jpg" ratio="1 / 0.52" style={{ background: c.surfaceAlt }} />
            <Tape className="absolute" style={{ top: "-1.4cqw", right: "10cqw", width: "20cqw", height: "5cqw", rotate: "4deg" }} />
            <p className="absolute" style={{ ...hd, left: "0", top: "-29cqw", fontSize: "11.5cqw", textShadow: "0 0 3cqw " + c.background }}>
              Emma
              <span className="block normal-case" style={{ ...sc, fontSize: "10cqw", lineHeight: 0.8 }}>&amp;</span>
              Finn
            </p>
          </div>
          <div className="flex items-end justify-between" style={{ marginTop: "4cqw" }}>
            <div>
              <p style={{ ...small, fontSize: "2.6cqw", letterSpacing: "0.2em" }}>Emma + Finn</p>
              <span className="block" style={{ width: "30cqw", height: "0.25cqw", background: c.text, margin: "1.6cqw 0" }} />
              <p style={{ ...small, fontSize: "2cqw", letterSpacing: "0.2em", color: c.muted }}>Amsterdam</p>
            </div>
            <p style={{ ...hd, fontSize: "4.6cqw", letterSpacing: "0.16em" }}>12.09.2027</p>
          </div>
        </div>
      </div>
    );
  }

  if (theme.style === "groovy") {
    const vars = { ...Object.fromEntries(Object.entries(c).map(([k, v]) => [`--inv-${k}`, v])), "--u": "min(1.2cqw, 0.88cqh)" };
    const u = (n: number) => `calc(var(--u) * ${n})`;
    const hd = { fontFamily: fontStack(theme.headingFont), lineHeight: 1 } as CSSProperties;
    const sc = { fontFamily: fontStack(theme.scriptFont), lineHeight: 1 } as CSSProperties;
    return (
      <div className="relative overflow-hidden rounded-xl" style={{ ...vars, background: `color-mix(in srgb, ${c.line} 22%, ${c.background})`, color: c.text, containerType: "size" } as CSSProperties}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="absolute left-1/2 -translate-x-1/2" style={{ top: "9cqh", bottom: "9cqh", width: u(66) }}>
        <GroovyCard full className="h-full" strokeWidth={5}>
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p style={{ fontFamily: fontStack(theme.bodyFont), fontSize: u(2.6), color: c.muted, letterSpacing: "0.06em" }}>Wij gaan trouwen</p>
            <p style={{ ...hd, fontSize: u(11), color: c.accent, marginTop: u(5) }}>Emma</p>
            <p style={{ ...sc, fontSize: u(9), color: c.accent }}>&amp;</p>
            <p style={{ ...hd, fontSize: u(11), color: c.accent }}>Finn</p>
            <p style={{ ...hd, fontSize: u(4), color: c.muted, marginTop: u(6) }}>12 september 2027</p>
          </div>
        </GroovyCard>
        </div>
      </div>
    );
  }

  if (theme.style === "aurora") {
    const vars = { ...Object.fromEntries(Object.entries(c).map(([k, v]) => [`--inv-${k}`, v])), "--u": "min(1.2cqw, 0.88cqh)" };
    const u = (n: number) => `calc(var(--u) * ${n})`;
    const hd = { fontFamily: fontStack(theme.headingFont), lineHeight: 1.05 } as CSSProperties;
    const small = { fontFamily: fontStack(theme.bodyFont), letterSpacing: "0.22em", textTransform: "uppercase", fontWeight: 500 } as CSSProperties;
    return (
      <div className="relative overflow-hidden rounded-xl" style={{ ...vars, color: c.text, containerType: "size" } as CSSProperties}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <AuroraField className="h-full [&>div:last-child]:h-full">
          <div className="absolute left-1/2 -translate-x-1/2 text-center" style={{ top: "15cqh", bottom: "13cqh", width: u(62), background: c.surface, boxShadow: "0 2cqw 4cqw -2cqw rgb(40 20 10 / 0.5)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <p style={{ ...small, fontSize: u(2.8), color: c.muted }}>Wij gaan trouwen</p>
            <p style={{ ...hd, fontSize: u(11.5), marginTop: u(6) }}>
              Emma
              <span className="block" style={{ fontSize: u(6), lineHeight: 1.5 }}>&amp;</span>
              Finn
            </p>
            <span style={{ display: "block", width: u(9), height: 1, background: c.text, opacity: 0.6, marginTop: u(7) }} />
            <p style={{ ...hd, fontSize: u(4.6), marginTop: u(5) }}>12 september 2027</p>
          </div>
        </AuroraField>
      </div>
    );
  }

  if (theme.style === "mandarijn") {
    // Vult het kader in hoogte en breedte: alle maten gaan via u = het kleinste van 1cqw en 0.8cqh
    const vars = { ...Object.fromEntries(Object.entries(c).map(([k, v]) => [`--inv-${k}`, v])), "--u": "min(1.2cqw, 0.88cqh)" };
    const u = (n: number) => `calc(var(--u) * ${n})`;
    const hd = { fontFamily: fontStack(theme.headingFont), fontWeight: 700, lineHeight: 1.02, letterSpacing: "0.03em", textTransform: "uppercase" } as CSSProperties;
    const small = { fontFamily: fontStack(theme.bodyFont), letterSpacing: "0.2em", textTransform: "uppercase", fontWeight: 600 } as CSSProperties;
    return (
      <div className="relative overflow-hidden rounded-xl" style={{ ...vars, ...STRIPES, color: c.text, containerType: "size" } as CSSProperties}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div
          className="absolute left-1/2 flex -translate-x-1/2 flex-col items-center justify-center text-center"
          style={{ top: "4cqh", width: u(66), height: u(84), background: c.accent, color: c.surface, borderRadius: "50% / 26%" }}
        >
          <p style={{ ...small, fontSize: u(3.2) }}>Wij gaan trouwen</p>
          <p style={{ ...hd, fontSize: u(15), marginTop: u(6) }}>
            Emma
            <span className="block" style={{ fontSize: u(8.5), lineHeight: 1.1 }}>&amp;</span>
            Finn
          </p>
          <p style={{ ...small, fontSize: u(2.8), marginTop: u(6) }}>Amsterdam</p>
        </div>
        <div className="absolute left-1/2 -translate-x-1/2 text-center" style={{ bottom: "5cqh", width: u(54), background: c.surface, borderRadius: u(4), padding: `${u(3.4)} ${u(2)}`, boxShadow: `0 ${u(1.2)} ${u(3.6)} ${u(-1.8)} rgb(80 40 10 / 0.4)` }}>
          <p style={{ ...small, fontSize: u(3), color: c.accent }}>12 sept 2027</p>
        </div>
      </div>
    );
  }

  if (theme.style === "stijlvol") {
    // Zelfde opbouw als het beginscherm: handschrift, foto in een pil met dun kader, namen in gespatieerde hoofdletters en de datum
    const vars = Object.fromEntries(Object.entries(c).map(([k, v]) => [`--inv-${k}`, v]));
    const sc = { fontFamily: fontStack(scriptFontFor(theme)), color: c.muted, lineHeight: 1 } as CSSProperties;
    const hd = { fontFamily: fontStack(theme.headingFont), color: c.accent, fontWeight: 500, lineHeight: 1.2, letterSpacing: "0.2em", textTransform: "uppercase" } as CSSProperties;
    const small = { fontFamily: fontStack(theme.bodyFont), letterSpacing: "0.24em", textTransform: "uppercase", color: c.muted } as CSSProperties;
    return (
      <div className="relative overflow-hidden rounded-xl" style={{ ...vars, background: c.background, color: c.text, containerType: "inline-size" } as CSSProperties}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="relative text-center" style={{ aspectRatio: "100 / 112", padding: "7cqw 9cqw 0" }}>
          <p style={{ ...sc, fontSize: "7cqw" }}>Wij gaan trouwen</p>
          <ArchPhoto src="/images/lago-hero.jpg" shape="pill" ratio="1 / 1.4" className="mx-auto" style={{ width: "36cqw", marginTop: "4.5cqw" }} />
          <p style={{ ...hd, fontSize: "6cqw", marginTop: "7cqw" }}>
            Emma
            <span className="block normal-case" style={{ ...sc, color: c.accent, fontSize: "6.4cqw", letterSpacing: 0, lineHeight: 0.9 }}>en</span>
            Finn
          </p>
          <p style={{ ...small, fontSize: "2.4cqw", marginTop: "4cqw" }}>12.09.2027</p>
        </div>
      </div>
    );
  }

  if (theme.style === "cheers") {
    // Zelfde opbouw als het beginscherm: stiftkop, golvend fotokader met de namen eroverheen en de datum rechtsonder
    const mk = { fontFamily: fontStack(theme.headingFont), color: c.accent, lineHeight: 1 } as CSSProperties;
    const vars = Object.fromEntries(Object.entries(c).map(([k, v]) => [`--inv-${k}`, v]));
    return (
      <div className="relative overflow-hidden rounded-xl" style={{ ...vars, background: c.background, color: c.text, containerType: "inline-size" } as CSSProperties}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="relative" style={{ aspectRatio: "100 / 112" }}>
          <p className="absolute inset-x-0 text-center" style={{ ...mk, top: "5cqw", fontSize: "10cqw" }}>Jullie zijn uitgenodigd</p>
          <WavyPhoto src="/images/lago-hero.jpg" className="absolute" style={{ left: "21cqw", top: "17cqw", width: "58cqw" }} />
          <p className="absolute" style={{ ...mk, left: "8cqw", top: "66cqw", fontSize: "12cqw", rotate: "-5deg", textShadow: "0 0 2cqw " + c.background }}>
            Emma
            <span className="block" style={{ paddingLeft: "8cqw" }}>&amp; Finn <Heart className="inline-block" style={{ width: "4cqw", color: c.surfaceAlt }} /></span>
          </p>
          <p className="absolute text-right" style={{ right: "8cqw", bottom: "5cqw", fontFamily: fontStack(theme.bodyFont), fontSize: "4cqw", letterSpacing: "0.14em", color: c.text, fontWeight: 600, lineHeight: 1.4 }}>
            ZATERDAG<br />12.09.2027
          </p>
        </div>
      </div>
    );
  }

  if (theme.style === "terra") {
    // Zelfde opbouw als het beginscherm: datum onder elkaar, lijn, grote namen en de boog onderaan
    const hd = { fontFamily: fontStack(theme.headingFont), fontWeight: 500, textTransform: "uppercase", color: c.accent, lineHeight: 1.02 } as CSSProperties;
    return (
      <div className="relative overflow-hidden rounded-xl" style={{ background: c.background, color: c.text, containerType: "inline-size" } as CSSProperties}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="relative" style={{ aspectRatio: "100 / 112" }}>
          <p className="absolute text-center" style={{ ...hd, textTransform: "none", left: "6cqw", width: "22cqw", top: "10cqw", fontSize: "10cqw", lineHeight: 0.92 }}>
            <span className="block">12</span>
            <span className="block">09</span>
            <span className="block">27</span>
          </p>
          <span aria-hidden="true" className="absolute" style={{ left: "31cqw", top: "10cqw", height: "70cqw", width: "0.4cqw", background: c.accent }} />
          <div className="absolute" style={{ left: "37cqw", top: "10cqw", width: "58cqw" }}>
            <p style={{ ...hd, fontSize: "10cqw" }}>Emma</p>
            <p className="flex items-baseline" style={{ marginTop: "-0.5cqw" }}>
              <span style={{ fontFamily: fontStack(theme.scriptFont), color: c.accent, fontSize: "8cqw", lineHeight: 1, marginRight: "0.35em" }}>en</span>
              <span style={{ ...hd, fontSize: "10cqw" }}>Finn</span>
            </p>
          </div>
          <ArchStripes className="absolute" style={{ left: "37cqw", bottom: 0, width: "40cqw", ["--inv-accent" as string]: c.accent, ["--inv-background" as string]: c.background }} />
        </div>
      </div>
    );
  }

  if (theme.style === "winter") {
    // Zelfde opbouw als het beginscherm: dennentakken in de hoeken, gecentreerde namen
    const nm = { fontFamily: fontStack(theme.headingFont), fontSize: "9cqw", lineHeight: 1.2, letterSpacing: "0.2em", paddingLeft: "0.2em" } as CSSProperties;
    return (
      <div className="relative overflow-hidden rounded-xl" style={{ background: c.background, color: c.text, containerType: "inline-size", "--inv-fill": c.background } as CSSProperties}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="relative" style={{ aspectRatio: "100 / 112" }}>
          <FirBranch className="absolute" style={{ right: "-6cqw", top: "-2cqw", width: "60cqw", color: c.accent, transform: "rotate(4deg)" }} />
          <FirBranch className="absolute" style={{ left: "-12cqw", top: "76cqw", width: "56cqw", color: c.accent, transform: "scaleX(-1) rotate(-14deg)" }} />
          <FirBranch className="absolute" style={{ right: "-14cqw", top: "84cqw", width: "56cqw", color: c.accent, transform: "rotate(-24deg)" }} />
          <div className="absolute inset-x-0 text-center" style={{ top: "30cqw" }}>
            <p style={{ fontFamily: fontStack(theme.bodyFont), fontStyle: "italic", fontSize: "4cqw", letterSpacing: "0.1em", marginBottom: "6cqw" }}>Wij gaan trouwen</p>
            <p className="uppercase" style={nm}>Emma</p>
            <p style={{ fontFamily: fontStack(theme.scriptFont), fontSize: "10cqw", lineHeight: 1.1, color: c.accent }}>&amp;</p>
            <p className="uppercase" style={nm}>Finn</p>
            <p className="uppercase" style={{ fontFamily: fontStack(theme.bodyFont), fontSize: "3.4cqw", letterSpacing: "0.24em", marginTop: "7cqw" }}>12.09.2027</p>
          </div>
        </div>
      </div>
    );
  }

  if (theme.style === "klaproos") {
    // Zelfde opbouw als het beginscherm: klaprozen rechts en linksboven, de namen in de linker kolom
    const nm = { fontFamily: fontStack(theme.headingFont), fontSize: "10cqw", lineHeight: 1.08, letterSpacing: "0.03em" } as CSSProperties;
    return (
      <div className="relative overflow-hidden rounded-xl" style={{ background: c.background, color: c.text, containerType: "inline-size", "--inv-fill": c.background } as CSSProperties}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="relative" style={{ aspectRatio: "100 / 118" }}>
          <Poppy className="absolute" style={{ left: "-7cqw", top: "-3cqw", width: "34cqw", color: c.accent, transform: "rotate(8deg)" }} />
          <PoppyStem className="absolute" style={{ left: "58cqw", top: "22cqw", width: "54cqw", color: c.accent }} />
          <div className="absolute" style={{ left: "11cqw", top: "60cqw" }}>
            <p className="uppercase" style={{ fontFamily: fontStack(theme.bodyFont), fontSize: "2.8cqw", letterSpacing: "0.2em", lineHeight: 1.5, marginBottom: "5cqw", width: "30cqw" }}>Wij gaan trouwen</p>
            <p className="uppercase" style={nm}>Emma <span style={{ fontSize: "0.5em" }}>&amp;</span></p>
            <p className="uppercase" style={nm}>Finn</p>
            <p className="uppercase" style={{ fontFamily: fontStack(theme.bodyFont), fontSize: "3.4cqw", letterSpacing: "0.14em", marginTop: "6cqw" }}>12.09.2027</p>
          </div>
        </div>
      </div>
    );
  }

  if (theme.style === "groots") {
    // Zelfde opbouw als het beginscherm, in cqw zodat alles meeschaalt
    const script = { fontFamily: fontStack(theme.scriptFont), fontSize: "31cqw", lineHeight: 0.95, whiteSpace: "nowrap" } as CSSProperties;
    return (
      <div className="relative overflow-hidden rounded-xl" style={{ background: c.background, color: c.text, containerType: "inline-size" }}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="relative" style={{ aspectRatio: "100 / 112" }}>
          <p className="absolute inset-x-0 text-center uppercase" style={{ top: "8cqw", fontFamily: fontStack(theme.bodyFont), fontSize: "3.4cqw", letterSpacing: "0.24em" }}>
            Wij gaan trouwen
          </p>
          <div className="absolute inset-x-0" style={{ top: "14cqw" }}>
            <span className="block" style={{ ...script, marginLeft: "-1.5cqw", paddingLeft: "3cqw" }}>Emma</span>
            <span className="flex items-end justify-between" style={{ marginTop: "-2cqw", padding: "0 3cqw 0 6cqw" }}>
              <span className="uppercase" style={{ fontFamily: fontStack(theme.headingFont), fontSize: "7.4cqw", lineHeight: 1, marginBottom: "6cqw" }}>en</span>
              <span style={{ ...script, marginRight: "-6cqw" }}>Finn</span>
            </span>
          </div>
          <div className="absolute inset-x-0 text-center" style={{ top: "72cqw" }}>
            <span aria-hidden="true" className="mx-auto block" style={{ width: "0.3cqw", height: "9cqw", background: c.text }} />
            <p style={{ fontFamily: fontStack(theme.headingFont), fontSize: "9cqw", lineHeight: 1, marginTop: "4cqw", letterSpacing: "0.06em" }}>12.09.2027</p>
            <p className="uppercase" style={{ fontFamily: fontStack(theme.bodyFont), fontSize: "3cqw", letterSpacing: "0.24em", marginTop: "3cqw" }}>Utrecht · 14:00 uur</p>
          </div>
        </div>
      </div>
    );
  }

  if (theme.style === "illustrated") {
    const vars = { "--inv-background": c.background, "--inv-accent": c.accent, "--inv-text": c.text } as CSSProperties;
    return (
      <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-xl text-center" style={{ ...vars, background: c.background, color: c.text, containerType: "inline-size" }}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <River className="absolute inset-0 h-full w-full" />
        <div aria-hidden="true" className="absolute" style={{ left: "5%", bottom: "6%", width: "22%", aspectRatio: "100 / 130", transform: "rotate(22deg)" }}>
          <Coupe className="absolute inset-0 h-full w-full" />
          <Bow className="absolute" style={{ left: "22%", top: "66%", width: "56%" }} />
        </div>
        <div aria-hidden="true" className="absolute" style={{ right: "5%", bottom: "7%", width: "22%", aspectRatio: "100 / 130", transform: "rotate(-24deg)" }}>
          <Coupe className="absolute inset-0 h-full w-full" />
          <Bow className="absolute" style={{ left: "22%", top: "66%", width: "56%" }} />
        </div>
        {/* Fles die inschenkt: hij staat boven het begin van de blauwe rivier */}
        <Bottle className="absolute" style={{ left: "11%", top: "-15%", width: "15%", transform: "rotate(125deg)" }} />
        <Sparkle className="absolute" style={{ right: "14%", top: "14%", width: "6%" }} />
        <p className="relative text-[2.2rem] leading-[0.92] lowercase" style={{ fontFamily: fontStack(theme.headingFont), letterSpacing: "-0.02em" }}>
          emma
          <br />& finn
        </p>
        <p className="relative mt-3 text-[0.5rem] lowercase" style={{ fontFamily: fontStack(theme.bodyFont) }}>
          12.09.2027
        </p>
      </div>
    );
  }

  if (theme.style === "lago") {
    const vars = { "--inv-background": c.background, "--inv-accent": c.accent, "--inv-footerBackground": c.footerBackground } as CSSProperties;
    return (
      <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-xl text-center" style={{ ...vars, containerType: "inline-size" }}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/lago-hero.jpg" alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0" style={{ background: `color-mix(in srgb, ${c.footerBackground} 72%, transparent)` }} />
        <p className="relative text-[1.7rem] leading-[0.95] uppercase" style={{ fontFamily: fontStack(theme.headingFont), color: c.background }}>
          Emma
        </p>
        <p className="relative -my-0.5 text-[1.1rem] leading-none" style={{ fontFamily: fontStack(theme.scriptFont), color: c.background }}>
          en
        </p>
        <p className="relative text-[1.7rem] leading-[0.95] uppercase" style={{ fontFamily: fontStack(theme.headingFont), color: c.background }}>
          Finn
        </p>
        <p className="relative mt-3 text-[0.38rem] tracking-[0.3em] uppercase" style={{ fontFamily: fontStack(theme.headingFont), color: c.background }}>
          Wij gaan trouwen
        </p>
      </div>
    );
  }

  if (theme.style === "landgoed") {
    const vars = {
      "--inv-background": c.background,
      "--inv-surface": c.surface,
      "--inv-surfaceAlt": c.surfaceAlt,
      "--inv-accent": c.accent,
      "--inv-text": c.text,
    } as CSSProperties;
    return (
      <div className="relative flex items-center justify-center overflow-hidden rounded-xl" style={{ ...vars, background: c.background, containerType: "inline-size" }}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="relative w-[66%] text-center" style={{ background: c.surface, borderRadius: "999px", padding: "18cqw 4cqw" }}>
          <Vine className="absolute left-1/2 -translate-x-1/2" style={{ top: "3cqw", width: "48cqw" }} />
          <Vine flip className="absolute left-1/2 -translate-x-1/2" style={{ bottom: "3cqw", width: "48cqw" }} />
          <p className="relative text-[1.25rem] leading-[1.1]" style={{ fontFamily: fontStack(theme.scriptFont), color: c.text }}>
            Emma
            <span className="block text-[0.8rem]">&amp;</span>
            Finn
          </p>
          <p className="relative mt-1.5 text-[0.4rem] tracking-[0.18em] uppercase" style={{ fontFamily: fontStack(theme.headingFont), color: c.text }}>
            12 september 2027
          </p>
        </div>
      </div>
    );
  }

  if (theme.style === "burgundy") {
    const vars = {
      "--inv-background": c.background,
      "--inv-surface": c.surface,
      "--inv-surfaceAlt": c.surfaceAlt,
      "--inv-text": c.text,
    } as CSSProperties;
    return (
      <div className="relative flex flex-col justify-center overflow-hidden rounded-xl" style={{ ...vars, containerType: "inline-size" }}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <BurgStripes className="absolute inset-0" />
        <WavyCard className="relative mx-[12%] px-3 py-6 text-center">
          <p className="text-[0.85rem] leading-none" style={{ fontFamily: fontStack(theme.scriptFont), color: c.text }}>
            Wij gaan trouwen
          </p>
          <p className="mt-1.5 text-[1.5rem] leading-[1] uppercase" style={{ fontFamily: fontStack(theme.headingFont), color: c.text }}>
            Emma
          </p>
          <p className="text-[0.8rem] leading-[1.3]" style={{ fontFamily: fontStack(theme.scriptFont), color: c.text }}>
            en
          </p>
          <p className="text-[1.5rem] leading-[1] uppercase" style={{ fontFamily: fontStack(theme.headingFont), color: c.text }}>
            Finn
          </p>
          <p className="mt-2 text-[0.38rem] font-bold tracking-[0.12em] uppercase" style={{ fontFamily: fontStack(theme.bodyFont), color: c.text }}>
            12 september 2027
          </p>
        </WavyCard>
      </div>
    );
  }

  if (theme.style === "bourgondisch") {
    const vars = {
      "--inv-background": c.background,
      "--inv-surface": c.surface,
      "--inv-surfaceAlt": c.surfaceAlt,
      "--inv-accent": c.accent,
    } as CSSProperties;
    return (
      <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-xl" style={vars}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <BourgStripes className="absolute inset-0" />
        <Doodle kind="grapes" w="2.1rem" style={{ position: "absolute", left: "0.6rem", top: "0.5rem", transform: "rotate(-10deg)" }} />
        <Doodle kind="glass" w="1.3rem" style={{ position: "absolute", right: "0.9rem", top: "0.5rem", transform: "rotate(8deg)" }} />
        <Doodle kind="oyster" w="2rem" style={{ position: "absolute", left: "0.9rem", bottom: "0.6rem", transform: "rotate(-6deg)" }} />
        <Doodle kind="bottle" w="1rem" style={{ position: "absolute", right: "1.1rem", bottom: "0.3rem", transform: "rotate(14deg)" }} />
        <div
          className="relative w-[76%] px-3 py-5 text-center"
          style={{ background: c.surface, border: `2px solid ${c.accent}`, borderRadius: WOBBLE, boxShadow: `0 0 0 0.3rem ${c.surface}` }}
        >
          <p className="text-[0.4rem] tracking-[0.24em]" style={{ fontFamily: fontStack(theme.headingFont), color: c.text }}>
            12.09.2027
          </p>
          <p className="mt-1 text-[1.35rem] leading-[1.05]" style={{ fontFamily: fontStack(theme.scriptFont), color: c.text }}>
            Emma <span style={{ color: c.accent }}>&amp;</span> Finn
          </p>
          <p className="mt-1.5 text-[0.36rem] tracking-[0.26em] uppercase" style={{ fontFamily: fontStack(theme.headingFont), color: c.text }}>
            Vier met ons de liefde
          </p>
        </div>
      </div>
    );
  }

  if (theme.style === "sunset") {
    // Zelfde opbouw als het beginscherm: een perzikkleurige boogkaart met de namen in serif en een roze halfrond kaartje met de datum
    const vars = { "--inv-accent": c.accent, "--inv-text": c.text, "--inv-surfaceAlt": c.surfaceAlt, "--inv-surface": c.surface } as CSSProperties;
    return (
      <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-xl px-6" style={{ ...vars, background: c.background }}>
        <link rel="stylesheet" href={googleFontsHref("Allura", ...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="relative w-full px-4 pt-9 pb-12 text-center" style={{ background: c.surface, borderRadius: "50% 50% 0.7rem 0.7rem / 2.6rem 2.6rem 0.7rem 0.7rem" }}>
          <p className="text-[1.3rem] leading-[1.02]" style={{ fontFamily: fontStack(theme.headingFont), color: c.accent }}>
            Emma
            <span className="block text-[1.1rem] leading-[1]" style={{ fontFamily: fontStack("Allura"), color: c.text }}>
              &amp;
            </span>
            Finn
          </p>
        </div>
        <div className="relative -mt-9 w-[62%] px-2 pt-6 pb-2 text-center" style={{ background: c.surfaceAlt, borderRadius: "999px 999px 0.3rem 0.3rem / 100% 100% 0.3rem 0.3rem" }}>
          <p className="text-[0.9rem] leading-none" style={{ fontFamily: fontStack(theme.headingFont), color: c.accent }}>
            12 september
          </p>
          <Paperclip className="absolute -bottom-1.5 left-[62%] scale-[0.55]" />
        </div>
      </div>
    );
  }

  if (theme.style === "flowers") {
    const vars = {
      "--inv-accent": c.accent,
      "--inv-envelope": c.envelope,
      "--inv-text": c.text,
    } as CSSProperties;
    return (
      <div
        className="relative flex flex-col items-center justify-center overflow-hidden rounded-xl border px-4 text-center"
        style={{ ...vars, background: c.background, borderColor: c.line, color: c.text }}
      >
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <CornerSprigs corner="tl" seed={7} size="6.5rem" />
        <CornerSprigs corner="br" seed={13} size="6.5rem" />
        <p className="relative text-[0.4rem] tracking-[0.2em] uppercase" style={{ fontFamily: fontStack(theme.bodyFont), color: c.muted }}>
          Wij gaan trouwen
        </p>
        <p className="relative mt-2 text-[1.05rem] leading-[1.15] tracking-[0.16em] uppercase" style={{ fontFamily: fontStack(theme.headingFont) }}>
          Emma
          <span className="block text-[1rem] tracking-normal normal-case italic" style={{ fontFamily: fontStack(theme.scriptFont), color: c.accent }}>
            en
          </span>
          Finn
        </p>
        <div className="relative mt-3 flex items-center gap-2 text-[0.4rem] tracking-[0.2em] uppercase" style={{ fontFamily: fontStack(theme.bodyFont) }}>
          <span>Sep</span>
          <span className="h-4 w-px" style={{ background: c.line }} />
          <span className="text-[1.1rem] tracking-normal" style={{ fontFamily: fontStack(theme.headingFont) }}>
            12
          </span>
          <span className="h-4 w-px" style={{ background: c.line }} />
          <span>2027</span>
        </div>
      </div>
    );
  }

  if (theme.style === "lemon") {
    const blue = `color-mix(in srgb, ${c.buttonBackground} 78%, white)`;
    return (
      <div
        className="flex flex-col overflow-hidden rounded-xl border"
        style={{
          background: `repeating-linear-gradient(90deg, ${blue} 0 0.5rem, ${c.surface} 0.5rem 0.54rem, ${c.background} 0.54rem 1.06rem, ${c.surface} 1.06rem 1.1rem)`,
          borderColor: c.line,
          color: c.text,
        }}
      >
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="flex flex-1 flex-col px-5 pt-3 pb-2">
          <div className="relative flex flex-1 flex-col justify-center overflow-hidden text-center" style={{ background: c.surface }}>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[0.3rem]"
              style={{ background: blue }}
            />
            <LemonBranch className="absolute -top-1 -left-2 w-[36%]" />
            <div className="relative px-3 pt-8 pb-6">
              <p className="text-[0.95rem] leading-none tracking-[0.14em]" style={{ fontFamily: fontStack(theme.headingFont) }}>
                LUCIA
              </p>
              <p className="text-[1.1rem] leading-none" style={{ fontFamily: fontStack(theme.scriptFont), color: c.accent }}>
                &amp;
              </p>
              <p className="text-[0.95rem] leading-none tracking-[0.14em]" style={{ fontFamily: fontStack(theme.headingFont) }}>
                JUAN
              </p>
            </div>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[0.3rem]"
              style={{ background: blue }}
            />
          </div>
        </div>
        <div className="px-4 pb-3 text-center">
          <span
            className="inline-block px-4 py-1.5 text-[0.45rem] tracking-[0.14em]"
            style={{ background: c.buttonBackground, color: c.buttonText, borderRadius: radius, fontFamily: fontStack(theme.bodyFont) }}
          >
            RSVP invullen
          </span>
        </div>
      </div>
    );
  }

  if (theme.style === "sweet") {
    const gradient = {
      backgroundImage: `linear-gradient(180deg, ${c.accent}, color-mix(in srgb, ${c.accent} 55%, ${c.background}))`,
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      WebkitTextFillColor: "transparent",
    } as const;
    return (
      <div
        className="flex flex-col overflow-hidden rounded-xl border"
        style={{
          background: `repeating-linear-gradient(90deg, ${c.background} 0 0.45rem, ${c.surface} 0.45rem 0.5rem, ${c.accent} 0.5rem 0.62rem, ${c.surface} 0.62rem 0.67rem, ${c.accent} 0.67rem 0.84rem, ${c.surface} 0.84rem 0.89rem, ${c.accent} 0.89rem 1.01rem, ${c.surface} 1.01rem 1.06rem, ${c.background} 1.06rem 1.9rem)`,
          borderColor: c.line,
          color: c.text,
        }}
      >
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="flex flex-1 flex-col px-6 pt-3 pb-2">
          <div
            className="mx-auto flex w-[78%] flex-1 flex-col p-[0.2rem]"
            style={{ background: c.surface, borderRadius: "50% 50% 0.4rem 0.4rem / 3.4rem 3.4rem 0.4rem 0.4rem" }}
          >
            <div
              className="flex flex-1 flex-col justify-center px-2 pt-4 pb-2.5 text-center"
              style={{
                border: `0.12rem solid ${c.surfaceAlt}`,
                borderRadius: "50% 50% 0.3rem 0.3rem / 3.2rem 3.2rem 0.3rem 0.3rem",
              }}
            >
              <p className="text-[1.15rem] leading-[0.95]" style={{ fontFamily: fontStack(theme.headingFont), ...gradient }}>
                27
                <br />
                JUN
              </p>
              <p className="mt-1 text-[0.4rem] tracking-[0.25em]" style={{ fontFamily: fontStack(theme.bodyFont) }}>
                EMMA &amp; FINN
              </p>
              <p className="text-[0.85rem] leading-none" style={{ fontFamily: fontStack(theme.scriptFont) }}>
                Wij gaan trouwen
              </p>
            </div>
          </div>
        </div>
        <div className="px-4 pb-3 text-center">
          <span
            className="inline-block px-4 py-1.5 text-[0.45rem] tracking-[0.14em]"
            style={{
              background: c.buttonBackground,
              color: c.buttonText,
              borderRadius: radius,
              fontFamily: fontStack(theme.bodyFont),
            }}
          >
            RSVP invullen
          </span>
        </div>
      </div>
    );
  }

  if (theme.style === "modern") {
    // Het beginscherm in het klein: namen rechtsboven, de datum als reuzencijfers en het handschrift staand links
    const rows = [
      { t: "12", ml: "0.1rem" },
      { t: "09", ml: "1.7rem" },
      { t: "20", ml: "0.3rem" },
      { t: "27", ml: "1.7rem" },
    ];
    return (
      <div className="flex flex-col overflow-hidden rounded-xl border p-1.5" style={{ background: c.background, borderColor: c.line, color: c.text }}>
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="relative flex flex-1 flex-col overflow-hidden rounded-lg px-3 pt-2 pb-2" style={{ background: c.surface }}>
          <p className="text-right text-[0.65rem] tracking-[0.04em]" style={{ fontFamily: fontStack(theme.headingFont) }}>
            Emma &amp; Finn
          </p>
          <div className="relative mt-1 flex-1">
            <span
              className="absolute top-1 left-0 whitespace-nowrap text-[0.95rem] leading-none"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontFamily: fontStack(scriptFontFor(theme)), fontWeight: 500 }}
            >
              Wij gaan trouwen
            </span>
            <div className="absolute top-0 right-1 flex flex-col items-start" style={{ fontFamily: fontStack(theme.headingFont) }} aria-hidden="true">
              {rows.map((r, i) => (
                <span key={i} className="block text-[3rem] leading-[0.84] tracking-[-0.02em]" style={{ marginLeft: r.ml, marginTop: i ? "-0.2rem" : 0 }}>
                  {r.t}
                </span>
              ))}
            </div>
          </div>
          <p className="text-[1.05rem]" style={{ fontFamily: fontStack(theme.headingFont) }}>
            12.09.2027
          </p>
          <p className="text-[0.4rem] tracking-[0.24em] uppercase" style={{ color: c.muted }}>
            Utrecht
          </p>
        </div>
      </div>
    );
  }

  if (theme.style === "leaf") {
    return (
      <div
        className="overflow-hidden rounded-xl border"
        style={{
          background: c.background,
          borderColor: c.line,
          color: c.text,
          ["--inv-accent" as string]: c.accent,
          ["--inv-background" as string]: c.background,
        }}
      >
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="px-4 pt-3.5 pb-3 text-center" style={{ background: c.surface }}>
          <div className="mx-auto flex items-center justify-center gap-1.5">
            <Branch size={22} flip />
            <p className="text-[0.4rem] tracking-[0.28em] uppercase" style={{ color: c.muted, fontFamily: fontStack(theme.bodyFont) }}>
              Wij gaan trouwen
            </p>
            <Branch size={22} />
          </div>
          <div className="-mx-4 mt-1 overflow-hidden" style={{ aspectRatio: "100 / 56" }}>
            <HeroBranch fit="xMidYMid slice" className="!h-full" style={{ width: "100%", height: "100%", color: c.accent }} />
          </div>
          <p className="-mt-1 text-[1.45rem] leading-none font-medium" style={{ fontFamily: fontStack(theme.headingFont) }}>
            Emma &amp; Finn
          </p>
          <BranchPair size={70} className="mt-1" />
        </div>
        <div className="px-4 py-3 text-center" style={{ background: c.surfaceAlt }}>
          <span
            className="inline-block px-4 py-1.5 text-[0.45rem] tracking-[0.2em] uppercase"
            style={{
              background: c.buttonBackground,
              color: c.buttonText,
              borderRadius: radius,
              fontFamily: fontStack(theme.bodyFont),
            }}
          >
            RSVP invullen
          </span>
        </div>
        <div className="h-3" style={{ background: c.footerBackground }} />
      </div>
    );
  }

  if (theme.style === "nature") {
    return (
      <div
        className="overflow-hidden rounded-xl border"
        style={{
          background: c.background,
          borderColor: c.line,
          color: c.text,
          ["--inv-accent" as string]: c.accent,
          ["--inv-background" as string]: c.background,
        }}
      >
        <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
        <div className="relative flex h-[5.75rem] flex-col items-center justify-end overflow-hidden pb-5 text-center text-white">
          <NaturePhoto tone="warm" />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(to top, rgb(34 38 22 / .6), transparent 70%)" }}
          />
          <p
            className="relative text-[0.45rem] tracking-[0.3em] uppercase opacity-90"
            style={{ fontFamily: fontStack(theme.bodyFont) }}
          >
            Wij gaan trouwen
          </p>
          <p className="relative text-[1.9rem] leading-none" style={{ fontFamily: fontStack(theme.scriptFont) }}>
            Emma &amp; Finn
          </p>
        </div>
        <div className="relative px-4 pt-5 pb-3 text-center" style={{ background: c.background }}>
          <TornEdge fill={c.background} seed={4} style={{ bottom: "calc(100% - 1px)" }} />
          <p className="text-[1rem] leading-tight italic" style={{ fontFamily: fontStack(theme.headingFont) }}>
            Ben je erbij?
          </p>
          <SprigDivider className="mt-1.5" />
          <span
            className="mt-1.5 inline-block px-4 py-1.5 text-[0.45rem] tracking-[0.2em] uppercase"
            style={{
              background: c.buttonBackground,
              color: c.buttonText,
              borderRadius: radius,
              fontFamily: fontStack(theme.bodyFont),
            }}
          >
            RSVP invullen
          </span>
        </div>
        <div className="relative h-3" style={{ background: c.footerBackground }}>
          <TornEdge fill={c.footerBackground} seed={9} style={{ bottom: "calc(100% - 1px)" }} />
        </div>
      </div>
    );
  }

  return (
    <div
      className="overflow-hidden rounded-xl border"
      style={{ background: c.background, borderColor: c.line, color: c.text }}
    >
      <link rel="stylesheet" href={googleFontsHref(...themeFonts(theme))} precedence="inviti-fonts" />
      <div className="px-4 pt-5 pb-4 text-center">
        <p
          className="text-[0.5rem] tracking-[0.2em] uppercase"
          style={{ color: c.muted, fontFamily: fontStack(theme.bodyFont) }}
        >
          Wij gaan trouwen
        </p>
        <p className="mt-1 text-[1.7rem] leading-tight" style={{ fontFamily: fontStack(theme.headingFont) }}>
          Emma &amp; Finn
        </p>
        <span className="mx-auto mt-2 block h-px w-6" style={{ background: c.accent }} />
        <div className="mt-3 h-9 rounded-sm" style={{ background: c.line }} />
      </div>
      <div className="px-4 py-3 text-center" style={{ background: c.surfaceAlt }}>
        <span
          className="inline-block px-4 py-1.5 text-[0.5rem] tracking-[0.14em] uppercase"
          style={{
            background: c.buttonBackground,
            color: c.buttonText,
            borderRadius: radius,
            fontFamily: fontStack(theme.bodyFont),
          }}
        >
          RSVP invullen
        </span>
      </div>
      <div className="h-4" style={{ background: c.footerBackground }} />
    </div>
  );
}
