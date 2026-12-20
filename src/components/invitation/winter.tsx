"use client";

import { rich } from "./rich-text";
import { BlockImage, TextCta, LocationPhoto } from "./block-extras";
import type { CSSProperties, ReactNode } from "react";
import { InvHeading, InvTitle } from "./inv-title";
import type { Block, InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { StoryImg } from "./story-photo";
import { useCountdown } from "./use-countdown";
import { blockKey, mapsHref } from "@/lib/invitation/format";
import { FirBranch, PineCone, PineSprig } from "./winter-art";

/**
 * Stijl "winter": greige papier met donkergroene dennentakken in de hoeken, een dennenappel, gecentreerde naamletters in
 * wijd gespatieerde hoofdletters en schuine kleine lettertjes, zoals een gedrukte winterkaart.
 * Kleuren: background = papier, surfaceAlt = zandkleurig vlak, text = inkt, accent = dennengroen van de tekeningen,
 * footerBackground = donkere afsluiting. Alle maten staan in cqw; de padding staat steeds op een kind van de container.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;
const body = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;

const CONTAINER: CSSProperties = { containerType: "inline-size" };

type Tone = "paper" | "sand" | "dark";
const BG: Record<Tone, string> = { paper: col("background"), sand: col("surfaceAlt"), dark: col("footerBackground") };
const ink = (t: Tone) => (t === "dark" ? col("footerText") : col("text"));
const soft = (t: Tone) => (t === "dark" ? "color-mix(in srgb, var(--inv-footerText) 80%, transparent)" : col("muted"));
const line = (t: Tone) => (t === "dark" ? "color-mix(in srgb, var(--inv-footerText) 70%, transparent)" : col("accent"));
/** Variabele waarmee de tekeningen hun overlappende delen vullen. */
const fillOf = (t: Tone) => ({ "--inv-fill": BG[t] }) as CSSProperties;

/** Kleine hoofdletters met letterruimte. */
const caps = (size: number, spacing = 0.2): CSSProperties => ({ ...body, textTransform: "uppercase", fontSize: `${size}cqw`, letterSpacing: `${spacing}em`, lineHeight: 1.55 });

/** Datum als 12.04.2026. */
function numericDate(date: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}

/** Lettergrootte (in cqw) van de namen, zodat de langste naam midden op het beginscherm past. */
export function nameSize(...names: string[]) {
  const longest = Math.max(4, ...names.map((n) => n.length));
  return Math.min(8.4, 74 / (longest * 0.86));
}

function Wrap({ type, tone, children, className = "", pad = "14cqw 9cqw" }: { type: string; tone: Tone; children: ReactNode; className?: string; pad?: string }) {
  return (
    <section data-block={type} className={`relative overflow-hidden text-center ${className}`} style={{ background: BG[tone], color: ink(tone), ...fillOf(tone), ...CONTAINER }}>
      <div className="relative" style={{ padding: pad }}>
        {children}
      </div>
    </section>
  );
}

function Title({ title, eyebrow, tone, size = 9.5 }: { title: string; eyebrow?: string; tone: Tone; size?: number }) {
  return (
    <header className="text-center">
      {eyebrow && <p style={{ ...body, fontStyle: "italic", fontSize: "4cqw", letterSpacing: "0.1em", color: soft(tone), marginBottom: "4cqw" }}>{eyebrow}</p>}
      <InvHeading className="uppercase" style={{ ...heading, color: ink(tone), fontSize: `${size}cqw`, lineHeight: 1.1, letterSpacing: "0.14em" }}>
        {title}
      </InvHeading>
    </header>
  );
}

function Text({ children, tone, className = "" }: { children: ReactNode; tone: Tone; className?: string }) {
  return (
    <p className={`mx-auto whitespace-pre-line ${className}`} style={{ ...body, color: soft(tone), fontSize: "4cqw", lineHeight: 1.8, maxWidth: "72cqw" }}>
      {children}
    </p>
  );
}

function Button({ children, href, tone }: { children: ReactNode; href?: string; tone: Tone }) {
  const c = ink(tone);
  const style: CSSProperties = { ...caps(3, 0.26), color: c, border: `0.3cqw solid ${c}`, borderRadius: "var(--inv-radius)", padding: "3.6cqw 8cqw" };
  const cls = "inline-flex items-center justify-center";
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls} style={style}>
      {children}
    </a>
  ) : (
    <button type="button" className={cls} style={style}>
      {children}
    </button>
  );
}

/** Korte horizontale lijn tussen onderdelen. */
function Dash({ tone = "paper" as Tone }) {
  return <div aria-hidden="true" className="mx-auto" style={{ width: "10cqw", height: "0.3cqw", background: line(tone) }} />;
}

function Countdown({ date, time }: { date: string; time: string }) {
  const cells = useCountdown(date, time);
  return (
    <div className="grid grid-cols-4 text-center" style={{ marginTop: "9cqw", gap: "2cqw" }}>
      {cells.map(([value, label]) => (
        <div key={label}>
          <p className="tabular-nums" style={{ ...heading, fontSize: "10cqw", lineHeight: 1 }}>
            {value}
          </p>
          <p style={{ ...caps(2.4, 0.18), color: soft("sand"), marginTop: "2.4cqw" }}>{label}</p>
        </div>
      ))}
    </div>
  );
}

export function WinterBlockSection({ block, config }: { block: Block; config: InvitationConfig; index?: number }) {
  const date = numericDate(config.date);
  const names = `${config.partner1} & ${config.partner2}`;

  switch (block.type) {
    case "hero": {
      const size = nameSize(config.partner1, config.partner2);
      const nameStyle: CSSProperties = { ...heading, fontSize: `${size}cqw`, lineHeight: 1.15, letterSpacing: "0.2em", textTransform: "uppercase", paddingLeft: "0.2em" };
      return (
        <section data-block="hero" className="relative overflow-hidden" style={{ background: col("background"), color: col("text"), ...fillOf("paper"), ...CONTAINER }}>
          <div className="relative" style={{ aspectRatio: "100 / 150" }}>
            {/* Dennentakken: rechtsboven, linksonder en rechtsonder */}
            <FirBranch className="inv-pour absolute" style={{ right: "-6cqw", top: "-2cqw", width: "62cqw", color: col("accent"), transform: "rotate(4deg)" }} />
            <FirBranch className="absolute inv-sway-soft" style={{ left: "-12cqw", top: "114cqw", width: "58cqw", color: col("accent"), transform: "scaleX(-1) rotate(-14deg)" }} />
            <FirBranch className="absolute inv-sway-soft" style={{ right: "-14cqw", top: "122cqw", width: "60cqw", color: col("accent"), transform: "rotate(-24deg)", opacity: 0.9 }} />

            <div className="absolute inset-x-0 text-center" style={{ top: "40cqw" }}>
              {block.eyebrow && <p style={{ ...body, fontStyle: "italic", fontSize: "3.8cqw", letterSpacing: "0.12em", color: soft("paper"), marginBottom: "10cqw" }}>{block.eyebrow}</p>}
              <InvTitle aria-label={names}>
                <span className="block" style={nameStyle}>
                  {config.partner1}
                </span>
                <span className="block" style={{ ...script, fontSize: "11cqw", lineHeight: 1.1, margin: "3cqw 0", color: col("accent") }}>
                  &amp;
                </span>
                <span className="block" style={nameStyle}>
                  {config.partner2}
                </span>
              </InvTitle>
              <div style={{ marginTop: "12cqw" }}>
                {date && <p style={{ ...caps(3.6, 0.24), color: col("text") }}>{date}</p>}
                {(config.time || config.city) && (
                  <p style={{ ...body, fontStyle: "italic", fontSize: "4cqw", letterSpacing: "0.1em", color: soft("paper"), marginTop: "2.5cqw" }}>
                    {[config.time && `${config.time} uur`, config.city].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      );
    }

    case "countdown":
      return (
        <Wrap type="countdown" tone="sand" pad="16cqw 7cqw">
          <FirBranch className="absolute" style={{ right: "-8cqw", top: "-4cqw", width: "44cqw", color: col("accent") }} />
          <FirBranch className="absolute" style={{ left: "-8cqw", top: "-4cqw", width: "44cqw", color: col("accent"), transform: "scaleX(-1)" }} />
          <div style={{ paddingTop: "8cqw" }}>
            <Title title={block.title} eyebrow={block.eyebrow} tone="sand" size={8} />
            <Countdown date={config.date} time={config.time} />
          </div>
        </Wrap>
      );

    case "story":
      return (
        <Wrap type="story" tone="paper" pad="12cqw 9cqw 8cqw">
          <PineCone className="mx-auto" style={{ width: "12cqw", color: col("accent"), marginBottom: "9cqw" }} />
          <div className="relative mx-auto" style={{ width: "64cqw" }}>
            <div aria-hidden="true" className="absolute" style={{ inset: "-3.4cqw", border: `0.5cqw solid ${col("accent")}` }} />
            <div className="relative overflow-hidden" style={{ aspectRatio: "4 / 5", background: col("surfaceAlt") }}>
              {block.photo ? (
                <StoryImg src={block.photo} />
              ) : (
                <span className="absolute inset-0 grid place-items-center" aria-hidden="true" style={{ ...script, color: col("muted"), fontSize: "9cqw" }}>
                  foto
                </span>
              )}
            </div>
          </div>
          <div style={{ marginTop: "15cqw" }}>
            <Title title={block.title} eyebrow={block.eyebrow} tone="paper" />
          </div>
          <Text tone="paper" className="mt-[6cqw]">
            {rich(block.text)}
          </Text>
        </Wrap>
      );

    case "image":
      return (
        <Wrap type={blockKey(block)} tone="paper" pad="8cqw 9cqw 12cqw">
          <BlockImage block={block} />
        </Wrap>
      );

    case "text":
      return (
        <Wrap type={blockKey(block)} tone="paper" pad="8cqw 9cqw 12cqw">
          <PineSprig className="mx-auto" style={{ width: "34cqw", color: col("accent") }} />
          {block.title && (
            <InvHeading className="uppercase" style={{ ...heading, fontSize: "7.4cqw", lineHeight: 1.15, letterSpacing: "0.14em", marginTop: "7cqw" }}>
              {block.title}
            </InvHeading>
          )}
          {block.text && <Text tone="paper" className="mt-[5cqw]">{rich(block.text)}</Text>}
          <TextCta block={block}>
            {(cta) => (
              <Button tone="paper" href={cta.href}>
                {cta.label}
              </Button>
            )}
          </TextCta>
        </Wrap>
      );

    case "program":
      return (
        <Wrap type="program" tone="paper" pad="11cqw 9cqw 10cqw">
          <Title title={block.title} eyebrow={block.eyebrow} tone="paper" />
          <ul style={{ marginTop: "10cqw" }}>
            {block.items.map((item, i) => (
              <li key={i} style={{ padding: "5.5cqw 0" }}>
                {i > 0 && <div style={{ marginBottom: "8cqw" }}><Dash /></div>}
                <p style={{ ...caps(3.4, 0.24), color: col("accent") }}>{item.time}</p>
                <p className="uppercase" style={{ ...heading, fontSize: "6.4cqw", lineHeight: 1.2, letterSpacing: "0.14em", marginTop: "1.8cqw" }}>
                  {item.title}
                </p>
                {item.subtitle && <p style={{ ...body, fontStyle: "italic", color: col("muted"), fontSize: "4cqw", lineHeight: 1.5, marginTop: "1.8cqw" }}>{item.subtitle}</p>}
              </li>
            ))}
          </ul>
        </Wrap>
      );

    case "location":
      return (
        <Wrap type="location" tone="paper" pad="10cqw 9cqw 30cqw">
          <Title title={block.title} eyebrow={block.eyebrow} tone="paper" />
          <LocationPhoto block={block} style={{ marginTop: "7cqw" }} />
          <p className="mx-auto whitespace-pre-line" style={{ ...caps(3.5, 0.16), lineHeight: 1.9, marginTop: "8cqw", maxWidth: "70cqw" }}>
            {block.address}
          </p>
          <div style={{ marginTop: "9cqw" }}>
            <Button tone="paper" href={mapsHref(block.mapsUrl, block.title, config.city)}>
              {block.routeLabel || "Bekijk route"}
            </Button>
          </div>
          <FirBranch className="absolute inv-sway-soft" style={{ right: "-6cqw", bottom: "4cqw", width: "46cqw", color: col("accent"), transform: "rotate(-20deg)" }} />
        </Wrap>
      );

    case "dresscode":
      return (
        <Wrap type="dresscode" tone="paper" pad="8cqw 9cqw 16cqw">
          <PineSprig className="mx-auto" style={{ width: "34cqw", color: col("accent"), marginBottom: "6cqw", transform: "scaleX(-1)" }} />
          <Title title={block.title} eyebrow={block.eyebrow} tone="paper" size={8} />
          <Text tone="paper" className="mt-[6cqw]">{rich(block.text)}</Text>
          {block.colors.length > 0 && (
            <div className="flex justify-center" style={{ gap: "3.4cqw", marginTop: "8cqw" }}>
              {block.colors.map((c, i) => (
                <span key={i} className="block rounded-full" style={{ width: "10cqw", height: "10cqw", background: c, boxShadow: `0 0 0 0.5cqw ${col("background")}, 0 0 0 0.8cqw ${col("accent")}` }} />
              ))}
            </div>
          )}
        </Wrap>
      );

    case "rsvp":
      return (
        <Wrap type="rsvp" tone="sand" pad="14cqw 8cqw 16cqw">
          <PineCone className="mx-auto" style={{ width: "12cqw", color: col("accent"), marginBottom: "8cqw" }} />
          <Title title={block.title} eyebrow={block.eyebrow} tone="sand" size={9} />
          <Text tone="sand" className="mt-[6cqw]">{rich(block.text)}</Text>
          <div style={{ marginTop: "9cqw" }}>
            <Button tone="sand">{block.buttonLabel}</Button>
          </div>
        </Wrap>
      );

    case "footer":
      return (
        <section data-block="footer" className="relative overflow-hidden text-center" style={{ background: col("footerBackground"), color: col("footerText"), ...fillOf("dark"), ...CONTAINER }}>
          <FirBranch className="absolute" style={{ left: "-10cqw", top: "-4cqw", width: "50cqw", color: line("dark"), transform: "scaleX(-1)" }} />
          <FirBranch className="absolute" style={{ right: "-10cqw", top: "-4cqw", width: "50cqw", color: line("dark") }} />
          <div style={{ padding: "34cqw 8cqw 28cqw" }}>
            <p style={{ ...script, fontSize: "17cqw", lineHeight: 1 }}>{block.closing || (config.kind === "after_wedding" ? "Liefs" : "Tot dan")}</p>
            <p className="uppercase" style={{ ...heading, fontSize: "5.6cqw", letterSpacing: "0.18em", marginTop: "7cqw" }}>{names}</p>
            {block.contactEmail && <p style={{ ...body, fontSize: "3.8cqw", marginTop: "8cqw", opacity: 0.85 }}>{block.contactLabel || "Vragen? mail naar"} {block.contactEmail}</p>}
            {(date || config.city) && <p style={{ ...caps(2.8, 0.24), marginTop: "4cqw", opacity: 0.7 }}>{[date, config.city].filter(Boolean).join("  ·  ")}</p>}
          </div>
        </section>
      );
  }
}
