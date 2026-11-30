"use client";

import { BlockImage, TextCta } from "./block-extras";
import type { CSSProperties, ReactNode } from "react";
import { InvHeading, InvTitle } from "./inv-title";
import type { Block, InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { StoryImg } from "./story-photo";
import { useCountdown } from "./use-countdown";
import { blockKey, mapsHref } from "@/lib/invitation/format";
import { DoodleBow, DoodleCake, DoodleCoupe, DoodleCouple, DoodleHeart, DoodleHearts, DoodleRings, DoodleSprig, DoodleTable, DoodleVase, HeartLine } from "./doodle-art";

/**
 * Stijl "doodle": een handgetekende kaart in één inktkleur op crèmekleurig papier, met een dansend bruidspaar, ringen, taart,
 * hartjes en een golvende lijn met hartjes. De titels zijn grote, speelse hoofdletters, de rest is handschrift.
 * Kleuren: background = papier, surfaceAlt = warmer vlak, text en accent = inkt, footerBackground = donkere afsluiting.
 * Alle maten staan in cqw; de padding staat steeds op een kind van de container.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;
const BIG = { textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 } satisfies CSSProperties;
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
const caps = (size: number, spacing = 0.08): CSSProperties => ({ ...body, textTransform: "uppercase", fontSize: `${size}cqw`, letterSpacing: `${spacing}em`, lineHeight: 1.55 });

/** Datum als 12.04.2026. */
function numericDate(date: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}

/** Lettergrootte (in cqw) van de namen op het beginscherm. */
export function nameSize(...names: string[]) {
  const longest = Math.max(4, ...names.map((n) => n.length));
  return Math.min(6.6, 52 / (longest * 1.1 + 4));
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

function Title({ title, eyebrow, tone, size = 10.5 }: { title: string; eyebrow?: string; tone: Tone; size?: number }) {
  return (
    <header className="text-center">
      {eyebrow && <p style={{ ...body, fontSize: "4.4cqw", color: soft(tone), marginBottom: "2cqw" }}>{eyebrow}</p>}
      <InvHeading style={{ ...heading, ...BIG, color: ink(tone), fontSize: `${size}cqw`, lineHeight: 1.05 }}>{title}</InvHeading>
    </header>
  );
}

function Text({ children, tone, className = "" }: { children: ReactNode; tone: Tone; className?: string }) {
  return (
    <p className={`mx-auto whitespace-pre-line ${className}`} style={{ ...body, color: soft(tone), fontSize: "4.6cqw", lineHeight: 1.55, maxWidth: "74cqw" }}>
      {children}
    </p>
  );
}

function Button({ children, href, tone }: { children: ReactNode; href?: string; tone: Tone }) {
  const c = ink(tone);
  const style: CSSProperties = { ...caps(4, 0.1), color: c, border: `0.5cqw solid ${c}`, borderRadius: "var(--inv-radius)", padding: "2.8cqw 8cqw" };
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

/** Klein hartje tussen onderdelen. */
function Dash({ tone = "paper" as Tone }) {
  return <DoodleHeart className="mx-auto" style={{ width: "5cqw", color: line(tone) }} />;
}

function Countdown({ date, time }: { date: string; time: string }) {
  const cells = useCountdown(date, time);
  return (
    <div className="grid grid-cols-4 text-center" style={{ marginTop: "9cqw", gap: "2cqw" }}>
      {cells.map(([value, label]) => (
        <div key={label}>
          <p className="tabular-nums" style={{ ...heading, fontSize: "11cqw", lineHeight: 1 }}>
            {value}
          </p>
          <p style={{ ...caps(3.2, 0.06), color: soft("sand"), marginTop: "1.6cqw" }}>{label}</p>
        </div>
      ))}
    </div>
  );
}

const ICONS = [DoodleRings, DoodleCoupe, DoodleCake, DoodleHearts];

export function DoodleBlockSection({ block, config }: { block: Block; config: InvitationConfig; index?: number }) {
  const date = numericDate(config.date);
  const names = `${config.partner1} & ${config.partner2}`;
  const ink1 = col("accent");

  switch (block.type) {
    case "hero": {
      const size = nameSize(config.partner1, config.partner2);
      const headline = (block.eyebrow || "Wij gaan trouwen").trim();
      const words = headline.split(/\s+/);
      const mid = Math.ceil(words.length / 2);
      const lines = words.length > 1 ? [words.slice(0, mid).join(" "), words.slice(mid).join(" ")] : [headline];
      const longest = Math.max(...lines.map((l) => l.length));
      const hSize = Math.min(15.5, 80 / (longest * 0.74));
      return (
        <section data-block="hero" className="relative overflow-hidden" style={{ background: col("background"), color: col("text"), ...fillOf("paper"), ...CONTAINER }}>
          <div className="relative" style={{ aspectRatio: "100 / 138" }}>
            <DoodleCouple className="absolute inv-float" style={{ left: "24cqw", top: "3cqw", width: "52cqw", color: ink1 }} />
            <DoodleVase className="absolute" style={{ left: "9cqw", top: "18cqw", width: "10cqw", color: ink1 }} />
            <DoodleCake className="absolute" style={{ right: "9cqw", top: "15cqw", width: "12cqw", color: ink1 }} />

            <DoodleSprig className="absolute" style={{ right: "5cqw", top: "66cqw", width: "13cqw", color: ink1, transform: "rotate(-8deg)" }} />
            <div className="absolute inset-x-0 text-center" style={{ top: "41cqw" }}>
              <InvTitle aria-label={headline}>
                {lines.map((l, i) => {
                  // In de laatste regel vervangen de ringen de eerste o, zoals op het voorbeeld
                  const at = i === lines.length - 1 ? l.search(/o/i) : -1;
                  return (
                    <span key={i} className="block" style={{ ...heading, ...BIG, fontSize: `${hSize}cqw`, lineHeight: 1.08, transform: `rotate(${i ? 1.2 : -1.2}deg)` }}>
                      {at < 0 ? (
                        l
                      ) : (
                        <>
                          {l.slice(0, at)}
                          <DoodleRings style={{ display: "inline-block", width: "1.05em", verticalAlign: "-0.16em", margin: "0 -0.1em", color: ink1 }} />
                          {l.slice(at + 1)}
                        </>
                      )}
                    </span>
                  );
                })}
              </InvTitle>
              <DoodleBow className="mx-auto" style={{ width: "14cqw", color: ink1, marginTop: "5cqw" }} />
              <p style={{ ...body, fontWeight: 700, fontSize: `${size}cqw`, lineHeight: 1.25, marginTop: "5cqw", letterSpacing: "0.01em" }} aria-label={names}>
                {config.partner1} &amp; {config.partner2}
              </p>
              {date && <p style={{ ...heading, fontSize: "8cqw", lineHeight: 1, marginTop: "6cqw" }}>{date}</p>}
              {(config.time || config.city) && (
                <p style={{ ...body, fontSize: "4.6cqw", color: soft("paper"), marginTop: "3cqw" }}>
                  {[config.time && `${config.time} uur`, config.city].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </div>
        </section>
      );
    }

    case "countdown":
      return (
        <Wrap type="countdown" tone="sand" pad="9cqw 7cqw 14cqw">
          <HeartLine className="mx-auto" style={{ width: "86cqw", color: ink1, marginBottom: "4cqw" }} />
          <Title title={block.title} eyebrow={block.eyebrow} tone="sand" size={9.5} />
          <Countdown date={config.date} time={config.time} />
        </Wrap>
      );

    case "story":
      return (
        <Wrap type="story" tone="paper" pad="12cqw 9cqw 8cqw">
          <div className="relative mx-auto" style={{ width: "66cqw" }}>
            <div className="relative overflow-hidden" style={{ aspectRatio: "4 / 5", background: col("surfaceAlt"), border: `0.7cqw solid ${ink1}`, borderRadius: "46% 54% 48% 52% / 40% 42% 58% 60%" }}>
              {block.photo ? (
                <StoryImg src={block.photo} />
              ) : (
                <span className="absolute inset-0 grid place-items-center" aria-hidden="true" style={{ ...heading, color: col("muted"), fontSize: "9cqw" }}>
                  foto
                </span>
              )}
            </div>
            <DoodleHearts className="absolute inv-pulse" style={{ right: "-8cqw", bottom: "-6cqw", width: "20cqw", color: ink1 }} />
          </div>
          <div style={{ marginTop: "14cqw" }}>
            <Title title={block.title} eyebrow={block.eyebrow} tone="paper" />
          </div>
          <Text tone="paper" className="mt-[5cqw]">
            {block.text}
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
        <Wrap type={blockKey(block)} tone="paper" pad="9cqw 9cqw 12cqw">
          <DoodleBow className="mx-auto" style={{ width: "14cqw", color: ink1 }} />
          {block.title && (
            <InvHeading style={{ ...heading, ...BIG, fontSize: "9cqw", lineHeight: 1.1, marginTop: "5cqw" }}>{block.title}</InvHeading>
          )}
          {block.text && <Text tone="paper" className="mt-[4cqw]">{block.text}</Text>}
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
        <Wrap type="program" tone="paper" pad="11cqw 8cqw 10cqw">
          <Title title={block.title} eyebrow={block.eyebrow} tone="paper" />
          <ul style={{ marginTop: "8cqw" }}>
            {block.items.map((item, i) => {
              const Icon = ICONS[i % ICONS.length];
              const right = i % 2 === 1;
              return (
                <li key={i} className={`flex items-center ${right ? "flex-row-reverse text-right" : "text-left"}`} style={{ gap: "6cqw", padding: "5cqw 3cqw" }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ ...body, fontSize: "4.2cqw", color: ink1, fontWeight: 700 }}>{item.time}</p>
                    <p style={{ ...heading, ...BIG, fontSize: "7.6cqw", lineHeight: 1.1 }}>{item.title}</p>
                    {item.subtitle && <p style={{ ...body, color: col("muted"), fontSize: "4.4cqw", lineHeight: 1.35, marginTop: "1cqw" }}>{item.subtitle}</p>}
                  </div>
                  <Icon className="shrink-0" style={{ width: "16cqw", color: ink1 }} />
                </li>
              );
            })}
          </ul>
          <HeartLine className="mx-auto" style={{ width: "80cqw", color: ink1, marginTop: "3cqw" }} />
        </Wrap>
      );

    case "location":
      return (
        <Wrap type="location" tone="paper" pad="10cqw 9cqw 14cqw">
          <DoodleTable className="mx-auto" style={{ width: "82cqw", color: ink1, marginBottom: "5cqw" }} />
          <Title title={block.title} eyebrow={block.eyebrow} tone="paper" />
          <p className="mx-auto whitespace-pre-line" style={{ ...body, fontSize: "5cqw", lineHeight: 1.45, marginTop: "6cqw", maxWidth: "70cqw" }}>
            {block.address}
          </p>
          <div style={{ marginTop: "8cqw" }}>
            <Button tone="paper" href={mapsHref(block.mapsUrl, block.title, config.city)}>
              Bekijk route
            </Button>
          </div>
        </Wrap>
      );

    case "dresscode":
      return (
        <Wrap type="dresscode" tone="paper" pad="10cqw 9cqw 14cqw">
          <Title title={block.title} eyebrow={block.eyebrow} tone="paper" />
          <Text tone="paper" className="mt-[5cqw]">{block.text}</Text>
          {block.colors.length > 0 && (
            <div className="flex flex-wrap justify-center" style={{ gap: "3cqw", marginTop: "8cqw" }}>
              {block.colors.map((c, i) => (
                <DoodleHeart key={i} filled style={{ width: "13cqw", color: c, transform: `rotate(${(i % 3) * 6 - 6}deg)` }} />
              ))}
            </div>
          )}
        </Wrap>
      );

    case "rsvp":
      return (
        <Wrap type="rsvp" tone="sand" pad="12cqw 8cqw 14cqw">
          <DoodleHearts className="mx-auto" style={{ width: "22cqw", color: ink1, marginBottom: "4cqw" }} />
          <Title title={block.title} eyebrow={block.eyebrow} tone="sand" size={13} />
          <Text tone="sand" className="mt-[5cqw]">{block.text}</Text>
          <div style={{ marginTop: "8cqw" }}>
            <Button tone="sand">{block.buttonLabel}</Button>
          </div>
        </Wrap>
      );

    case "footer":
      return (
        <section data-block="footer" className="relative overflow-hidden text-center" style={{ background: col("footerBackground"), color: col("footerText"), ...fillOf("dark"), ...CONTAINER }}>
          <div style={{ padding: "12cqw 8cqw 16cqw" }}>
            <HeartLine className="mx-auto" style={{ width: "84cqw", color: col("footerText") }} />
            <p style={{ ...heading, ...BIG, fontSize: "14cqw", lineHeight: 1, marginTop: "8cqw" }}>{block.closing || (config.kind === "after_wedding" ? "Liefs" : "Tot dan")}</p>
            <p style={{ ...body, fontWeight: 700, fontSize: "6cqw", marginTop: "5cqw" }}>{names}</p>
            {block.contactEmail && <p style={{ ...body, fontSize: "4.4cqw", marginTop: "7cqw", opacity: 0.85 }}>Vragen? mail naar {block.contactEmail}</p>}
            {(date || config.city) && <p style={{ ...body, fontSize: "4cqw", marginTop: "3cqw", opacity: 0.75 }}>{[date, config.city].filter(Boolean).join("  ·  ")}</p>}
          </div>
        </section>
      );
  }
}
