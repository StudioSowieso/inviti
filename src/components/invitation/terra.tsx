"use client";

import { rich } from "./rich-text";
import { BlockImage, TextCta, LocationPhoto } from "./block-extras";
import type { CSSProperties, ReactNode } from "react";
import { InvHeading, InvTitle } from "./inv-title";
import type { Block, InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { StoryImg } from "./story-photo";
import { useCountdown } from "./use-countdown";
import { blockKey, formatDateUpper, mapsHref } from "@/lib/invitation/format";
import { ArchStripes, HalfMoons, VRule } from "./terra-art";

/**
 * Stijl "terra": een gedrukte kaart in terracotta op wit papier. Een datum die onder elkaar staat, dunne verticale lijnen,
 * grote hoofdletternamen met een sierlijk "en" en boogvormen in gestreepte banen.
 * Kleuren: background = papier, surfaceAlt = zacht blush vlak, accent = terracotta, text = bijna zwart.
 * Alle maten staan in cqw; de padding staat steeds op een kind van de container.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;
const body = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const BIG = { textTransform: "uppercase" } satisfies CSSProperties;

const CONTAINER: CSSProperties = { containerType: "inline-size" };

type Tone = "paper" | "sand" | "dark";
const BG: Record<Tone, string> = { paper: col("background"), sand: col("surfaceAlt"), dark: col("footerBackground") };
const ink = (t: Tone) => (t === "dark" ? col("footerText") : col("text"));
const soft = (t: Tone) => (t === "dark" ? "color-mix(in srgb, var(--inv-footerText) 80%, transparent)" : col("muted"));
const accent = (t: Tone) => (t === "dark" ? col("footerText") : col("accent"));

/** Kleine hoofdletters met veel letterruimte, zoals de lopende tekst op de kaart. */
const caps = (size: number, spacing = 0.16): CSSProperties => ({ ...body, textTransform: "uppercase", fontSize: `${size}cqw`, letterSpacing: `${spacing}em`, lineHeight: 1.7 });

/** Datum als dag, maand en jaar (twee cijfers) onder elkaar. */
function dateStack(date: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return m ? [m[3], m[2], m[1].slice(2)] : [];
}

/** Lettergrootte (in cqw) van de namen op het beginscherm. */
export function nameSize(...names: string[]) {
  const longest = Math.max(5, ...names.map((n) => n.length));
  return Math.min(13.5, 60 / (longest * 0.75 + 1.1));
}

function Wrap({ type, tone, children, className = "", pad = "14cqw 9cqw" }: { type: string; tone: Tone; children: ReactNode; className?: string; pad?: string }) {
  return (
    <section data-block={type} className={`relative overflow-hidden text-center ${className}`} style={{ background: BG[tone], color: ink(tone), ...CONTAINER }}>
      <div className="relative" style={{ padding: pad }}>
        {children}
      </div>
    </section>
  );
}

function Title({ title, eyebrow, tone, size = 9.5 }: { title: string; eyebrow?: string; tone: Tone; size?: number }) {
  return (
    <header className="text-center">
      <VRule className="mx-auto" style={{ height: "9cqw", marginBottom: "6cqw", background: accent(tone) }} />
      {eyebrow && <p style={{ ...caps(3.1, 0.22), color: soft(tone), marginBottom: "3cqw" }}>{eyebrow}</p>}
      <InvHeading style={{ ...heading, ...BIG, color: accent(tone), fontSize: `${size}cqw`, lineHeight: 1.08, fontWeight: 500 }}>{title}</InvHeading>
    </header>
  );
}

function Text({ children, tone, className = "" }: { children: ReactNode; tone: Tone; className?: string }) {
  return (
    <p className={`mx-auto whitespace-pre-line ${className}`} style={{ ...body, color: soft(tone), fontSize: "4.2cqw", lineHeight: 1.65, maxWidth: "72cqw" }}>
      {children}
    </p>
  );
}

function Button({ children, href, tone }: { children: ReactNode; href?: string; tone: Tone }) {
  const dark = tone === "dark";
  const style: CSSProperties = {
    ...caps(3.2, 0.2),
    background: dark ? col("footerText") : col("buttonBackground"),
    color: dark ? col("footerBackground") : col("buttonText"),
    borderRadius: "var(--inv-radius)",
    padding: "3.4cqw 9cqw",
  };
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

function Countdown({ date, time }: { date: string; time: string }) {
  const cells = useCountdown(date, time);
  return (
    <div className="grid grid-cols-4 text-center" style={{ marginTop: "9cqw", gap: "2cqw" }}>
      {cells.map(([value, label]) => (
        <div key={label}>
          <p className="tabular-nums" style={{ ...heading, color: col("accent"), fontSize: "11cqw", lineHeight: 1, fontWeight: 500 }}>
            {value}
          </p>
          <p style={{ ...caps(2.6, 0.18), color: soft("sand"), marginTop: "2cqw" }}>{label}</p>
        </div>
      ))}
    </div>
  );
}

export function TerraBlockSection({ block, config }: { block: Block; config: InvitationConfig; index?: number }) {
  switch (block.type) {
    case "hero": {
      const stack = dateStack(config.date);
      const lead = (block.eyebrow || "Wij gaan trouwen").trim();
      const size = nameSize(config.partner1, config.partner2);
      const names = `${config.partner1} en ${config.partner2}`;
      const longDate = formatDateUpper(config.date);
      return (
        <section data-block="hero" className="relative overflow-hidden" style={{ background: col("background"), color: col("text"), ...CONTAINER }}>
          <div className="relative" style={{ aspectRatio: "100 / 148" }}>
            {/* Linkerkolom: datum en opgedraaide tekst delen één as, de lijn ernaast loopt er in één stuk langs */}
            {stack.length > 0 && (
              <p
                className="absolute text-center"
                style={{ ...heading, color: col("accent"), left: "6cqw", width: "22cqw", top: "13cqw", fontSize: "12cqw", lineHeight: 0.92, fontWeight: 500 }}
                aria-label={longDate}
              >
                {stack.map((s) => (
                  <span key={s} className="block">
                    {s}
                  </span>
                ))}
              </p>
            )}
            <VRule className="absolute" style={{ left: "31cqw", top: "13cqw", height: "81cqw" }} />
            <InvTitle
              aria-label={lead}
              className="absolute"
              style={{
                ...caps(2.8, 0.22),
                left: "6cqw",
                width: "22cqw",
                top: "56cqw",
                height: "38cqw",
                writingMode: "vertical-rl",
                transform: "rotate(180deg)",
                textAlign: "right",
                lineHeight: "22cqw",
              }}
            >
              {lead}
            </InvTitle>

            {/* Namen en gegevens, bovenaan op één lijn met de datum */}
            <div className="absolute" style={{ left: "37cqw", top: "13cqw", width: "58cqw" }}>
              <p aria-label={names} style={{ color: col("accent") }}>
                <span className="block" style={{ ...heading, ...BIG, fontSize: `${size}cqw`, lineHeight: 1.02, fontWeight: 500 }}>
                  {config.partner1}
                </span>
                <span className="flex items-baseline" style={{ marginTop: "-0.5cqw" }}>
                  <span style={{ ...script, fontSize: `${size * 0.85}cqw`, lineHeight: 1, marginRight: "0.35em" }}>en</span>
                  <span style={{ ...heading, ...BIG, fontSize: `${size}cqw`, lineHeight: 1.02, fontWeight: 500 }}>{config.partner2}</span>
                </span>
              </p>
              <div style={{ marginTop: "10cqw" }}>
                {longDate && <p style={{ ...caps(3.4, 0.12), fontWeight: 500 }}>{longDate}</p>}
                {(config.time || config.city) && (
                  <p style={{ ...caps(2.7, 0.16), marginTop: "3cqw" }}>
                    {config.time && <span className="block">{`${config.time} uur`}</span>}
                    {config.city && <span className="block">{config.city}</span>}
                  </p>
                )}
              </div>
            </div>

            {/* Boog van banen onderaan */}
            <ArchStripes className="absolute" style={{ left: "37cqw", bottom: 0, width: "58cqw" }} />
          </div>
        </section>
      );
    }

    case "countdown":
      return (
        <Wrap type="countdown" tone="sand" pad="14cqw 7cqw 14cqw">
          <Title title={block.title} eyebrow={block.eyebrow} tone="sand" size={10} />
          <Countdown date={config.date} time={config.time} />
        </Wrap>
      );

    case "story":
      return (
        <Wrap type="story" tone="paper" pad="12cqw 10cqw 12cqw">
          {/* De foto staat in een boogvenster */}
          <div
            className="relative mx-auto overflow-hidden"
            style={{ width: "62cqw", aspectRatio: "4 / 5.4", background: col("surfaceAlt"), borderRadius: "31cqw 31cqw 0 0" }}
          >
            {block.photo ? (
              <StoryImg src={block.photo} />
            ) : (
              <span className="absolute inset-0 grid place-items-center" aria-hidden="true" style={{ ...script, color: col("accent"), fontSize: "12cqw" }}>
                foto
              </span>
            )}
          </div>
          <div style={{ marginTop: "12cqw" }}>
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
        <Wrap type={blockKey(block)} tone="paper" pad="12cqw 9cqw 12cqw">
          {block.title && (
            <InvHeading style={{ ...heading, ...BIG, color: col("accent"), fontSize: "9cqw", lineHeight: 1.1, fontWeight: 500 }}>{block.title}</InvHeading>
          )}
          {block.text && <Text tone="paper" className="mt-[5cqw]">{rich(block.text)}</Text>}
          <TextCta block={block}>
            {(cta) => (
              <div style={{ marginTop: "7cqw" }}>
                <Button tone="paper" href={cta.href}>
                  {cta.label}
                </Button>
              </div>
            )}
          </TextCta>
        </Wrap>
      );

    case "program":
      return (
        <Wrap type="program" tone="paper" pad="12cqw 8cqw 8cqw">
          <Title title={block.title} eyebrow={block.eyebrow} tone="paper" />
          <ul style={{ marginTop: "10cqw" }}>
            {block.items.map((item, i) => (
              <li key={i} style={{ paddingBottom: "8cqw" }}>
                {i > 0 && <VRule className="mx-auto" style={{ height: "8cqw", marginBottom: "8cqw", opacity: 0.6 }} />}
                <p style={{ ...caps(3.2, 0.2), color: col("accent") }}>{item.time}</p>
                <p style={{ ...script, color: col("text"), fontSize: "11cqw", lineHeight: 1.05, marginTop: "2cqw" }}>{item.title}</p>
                {item.subtitle && <p style={{ ...body, color: col("muted"), fontSize: "4cqw", lineHeight: 1.5, marginTop: "2cqw" }}>{item.subtitle}</p>}
              </li>
            ))}
          </ul>
        </Wrap>
      );

    case "location":
      return (
        <Wrap type="location" tone="paper" pad="12cqw 9cqw 14cqw">
          <HalfMoons className="mx-auto" style={{ width: "30cqw", marginBottom: "9cqw" }} />
          <Title title={block.title} eyebrow={block.eyebrow} tone="paper" />
          <LocationPhoto block={block} shape="arch" style={{ marginTop: "7cqw" }} />
          <p className="mx-auto whitespace-pre-line" style={{ ...caps(3.4, 0.14), marginTop: "7cqw", maxWidth: "70cqw", lineHeight: 1.9 }}>
            {block.address}
          </p>
          <div style={{ marginTop: "8cqw" }}>
            <Button tone="paper" href={mapsHref(block.mapsUrl, block.title, config.city)}>
              {block.routeLabel || "Bekijk route"}
            </Button>
          </div>
        </Wrap>
      );

    case "dresscode":
      return (
        <Wrap type="dresscode" tone="sand" pad="12cqw 9cqw 14cqw">
          <Title title={block.title} eyebrow={block.eyebrow} tone="sand" />
          <Text tone="sand" className="mt-[6cqw]">{rich(block.text)}</Text>
          {block.colors.length > 0 && (
            <div className="flex flex-wrap justify-center" style={{ gap: "4cqw", marginTop: "9cqw" }}>
              {block.colors.map((c, i) => (
                <span key={i} aria-hidden="true" style={{ display: "block", width: "14cqw", height: "20cqw", background: c, borderRadius: "7cqw 7cqw 0 0" }} />
              ))}
            </div>
          )}
        </Wrap>
      );

    case "rsvp":
      return (
        <Wrap type="rsvp" tone="paper" pad="14cqw 8cqw 14cqw">
          <ArchStripes className="mx-auto" style={{ width: "44cqw", marginBottom: "10cqw" }} />
          <Title title={block.title} eyebrow={block.eyebrow} tone="paper" size={11} />
          <Text tone="paper" className="mt-[6cqw]">{rich(block.text)}</Text>
          <div style={{ marginTop: "8cqw" }}>
            <Button tone="paper">{block.buttonLabel}</Button>
          </div>
        </Wrap>
      );

    case "footer":
      return (
        <section data-block="footer" className="relative overflow-hidden text-center" style={{ background: col("footerBackground"), color: col("footerText"), ...CONTAINER }}>
          <div style={{ padding: "16cqw 8cqw 16cqw" }}>
            <p style={{ ...script, fontSize: "17cqw", lineHeight: 1.05 }}>{block.closing || (config.kind === "after_wedding" ? "Liefs" : "Tot dan")}</p>
            <p style={{ ...heading, ...BIG, letterSpacing: "0.14em", fontSize: "5.4cqw", marginTop: "7cqw", fontWeight: 500 }}>
              {config.partner1} + {config.partner2}
            </p>
            {block.contactEmail && <p style={{ ...body, fontSize: "3.8cqw", marginTop: "8cqw", opacity: 0.85 }}>{block.contactLabel || "Vragen? mail naar"} {block.contactEmail}</p>}
            {(config.date || config.city) && <p style={{ ...caps(3, 0.18), marginTop: "4cqw", opacity: 0.8 }}>{[formatDateUpper(config.date), config.city].filter(Boolean).join("  ·  ")}</p>}
          </div>
        </section>
      );
  }
}
