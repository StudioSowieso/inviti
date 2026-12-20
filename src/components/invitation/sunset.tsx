"use client";

import { rich } from "./rich-text";
import { BlockImage, TextCta, LocationPhoto } from "./block-extras";
import { useMemo, type CSSProperties, type ReactNode } from "react";
import { InvHeading } from "./inv-title";
import { fontStack } from "@/lib/invitation/fonts";
import { blockKey, formatDateLong, mapsHref, nameScale } from "@/lib/invitation/format";
import type { Block, InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { StoryImg } from "./story-photo";
import { useCountdown } from "./use-countdown";

/**
 * Stijl "sunset": een oranje tafel met papieren kaartjes in perzik, rood en roze, boogvormen, een golvende
 * zijrand en een paperclip. Typografie: een stevige serif voor koppen, een rustige sans voor kleine kapitalen en
 * lopende tekst, en een fijn handschrift alleen als accent. Alle kleuren komen uit het thema:
 * achtergrond = oranje, surface = perzik, surfaceAlt = roze, accent = rood.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
/** Fijn handschrift, alleen als accent (de & en de afsluiting). */
export const script = { fontFamily: fontStack("Allura") } satisfies CSSProperties;
const CAPS = "uppercase tracking-[0.22em] font-medium";

/** Paperclip in goud. */
export function Paperclip({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 30 58" width="26" height="50" aria-hidden="true" className={`inv-swing ${className}`} style={style} fill="none" stroke="#dcb85f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3C7 3 5 14 9 26c3 10 5 18 5.5 23C15 55 23 54 22.5 47L17 22C15.5 14 21 13 22 19l3 13" />
    </svg>
  );
}

/** Een halfrond kaartje (platte kant onderaan) met optioneel een paperclip. */
export function HalfCard({ children, clip = true, className = "", tone = "surfaceAlt" }: { children: ReactNode; clip?: boolean; className?: string; tone?: keyof ThemeColors }) {
  return (
    <div
      className={`relative mx-auto ${className}`}
      style={{
        background: col(tone),
        borderRadius: "999px 999px 0.5rem 0.5rem / 100% 100% 0.5rem 0.5rem",
        boxShadow: "0 14px 24px -14px rgb(60 20 5 / .55)",
      }}
    >
      {children}
      {clip && <Paperclip className="absolute -bottom-2 left-[62%]" style={{ transform: "rotate(8deg)" }} />}
    </div>
  );
}

/** Een kaart met golvende linker- en rechterrand, zoals de perzikkleurige kaart in het ontwerp. */
export function WavyCard({ children, tone = "surface", className = "" }: { children: ReactNode; tone?: keyof ThemeColors; className?: string }) {
  const path = useMemo(() => {
    const pts: string[] = [];
    for (let y = 0; y <= 100; y += 1) pts.push(`${(5 + 4.2 * Math.sin((y / 100) * Math.PI * 2 * 5.5)).toFixed(2)} ${y}`);
    return `M10 0 L${pts.join(" L")} L10 100 Z`;
  }, []);
  const fill = col(tone);
  return (
    <div className={`relative ${className}`} style={{ paddingInline: "0.62rem" }}>
      <div className="absolute inset-y-0 right-[0.6rem] left-[0.6rem]" style={{ background: fill }} />
      <svg aria-hidden="true" viewBox="0 0 10 100" preserveAspectRatio="none" className="absolute inset-y-0 left-0 w-[0.65rem]" style={{ fill }}>
        <path d={path} />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 10 100" preserveAspectRatio="none" className="absolute inset-y-0 right-0 w-[0.65rem] scale-x-[-1]" style={{ fill }}>
        <path d={path} />
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}

function Card({ children, tone = "surface", bg, className = "" }: { children: ReactNode; tone?: keyof ThemeColors; bg?: string; className?: string }) {
  return (
    <div
      className={`relative rounded-[1.2rem] ${className}`}
      style={{ background: bg ?? col(tone), boxShadow: "0 14px 24px -14px rgb(60 20 5 / .55)" }}
    >
      {children}
    </div>
  );
}

function Eyebrow({ children, color = "muted" }: { children: ReactNode; color?: keyof ThemeColors }) {
  return (
    <p className={`mb-2 text-[0.52rem] ${CAPS}`} style={{ color: col(color) }}>
      {children}
    </p>
  );
}

function SerifTitle({ children, color = "accent", size = "2.1rem" }: { children: ReactNode; color?: keyof ThemeColors; size?: string }) {
  return (
    <InvHeading className="leading-[1.08] tracking-[-0.005em] text-balance" style={{ ...heading, color: col(color), fontSize: size }}>
      {children}
    </InvHeading>
  );
}

function Button({ children, href, tone = "buttonBackground" }: { children: ReactNode; href?: string; tone?: keyof ThemeColors }) {
  const cls = "inline-block px-6 py-2.5 text-[0.55rem] font-medium tracking-[0.22em] uppercase";
  const style = { background: col(tone), color: col("buttonText"), borderRadius: "var(--inv-radius)" } satisfies CSSProperties;
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls} style={style}>
      {children}
    </a>
  ) : (
    <button type="button" className={cls} style={style}>
      {children}
    </button>
  );
}

function SunsetCountdown({ date, time }: { date: string; time: string }) {
  const cells = useCountdown(date, time);
  return (
    <div className="mt-6 grid grid-cols-4 text-center">
      {cells.map(([value, label], i) => (
        <div key={label} style={i > 0 ? { borderLeft: "1px solid currentColor", borderLeftColor: "color-mix(in srgb, currentColor 30%, transparent)" } : undefined}>
          <p className="text-[2rem] leading-none tabular-nums" style={heading}>
            {value}
          </p>
          <p className={`mt-2 text-[0.42rem] ${CAPS}`}>{label}</p>
        </div>
      ))}
    </div>
  );
}

/** Tekst op een boog, zoals "Together with their families" in het voorbeeld. */
function ArcText({ children, color }: { children: string; color: string }) {
  const text = children.trim();
  const size = Math.max(5.5, Math.min(9, 215 / (Math.max(text.length, 1) * 0.95)));
  return (
    <svg aria-hidden="true" viewBox="0 0 300 80" className="absolute inset-x-0 top-0 w-full">
      <defs>
        <path id="sunset-arc" d="M 38 80 A 112 112 0 0 1 262 80" />
      </defs>
      <text fill={color} fontSize={size} letterSpacing={size * 0.24} textAnchor="middle" style={{ textTransform: "uppercase", fontFamily: "var(--inv-body)", fontWeight: 500 }}>
        <textPath href="#sunset-arc" startOffset="50%">
          {text}
        </textPath>
      </text>
    </svg>
  );
}

function dateScript(date: string) {
  const d = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("nl-NL", { timeZone: "UTC", day: "numeric", month: "long" }).format(d);
}

export function SunsetBlockSection({ block, config, index }: { block: Block; config: InvitationConfig; index: number }) {
  void index;
  const body = "text-[0.78rem] leading-[1.75] whitespace-pre-line";
  const wrap = "relative px-5 py-3";

  switch (block.type) {
    case "hero":
      return (
        <section data-block="hero" className="relative px-5 pt-10 pb-8" style={{ background: col("background") }}>
          <div className="relative px-6 pt-[6.4rem] pb-[6.2rem] text-center">
            {/* kaart met een boogvormige bovenkant */}
            <div aria-hidden="true" className="absolute inset-0" style={{ borderRadius: "50% 50% 1.2rem 1.2rem / 150px 150px 1.2rem 1.2rem", background: col("surface"), boxShadow: "0 14px 24px -14px rgb(60 20 5 / .55)" }} />
            {block.eyebrow && <ArcText color={col("muted")}>{block.eyebrow}</ArcText>}
            <div className="relative leading-[1.02] tracking-[-0.01em]" style={{ ...heading, color: col("accent"), fontSize: `${3 * nameScale(10, config.partner1, config.partner2)}rem` }}>
              <p className="break-words">{config.partner1}</p>
              <p className="my-2 text-[2.2rem] leading-none" style={{ ...script, color: col("text") }}>
                &amp;
              </p>
              <p className="break-words">{config.partner2}</p>
            </div>
          </div>
          <HalfCard className="-mt-[4.8rem] w-[70%] px-4 pt-11 pb-7 text-center">
            <p className="text-[1.65rem] leading-[1.05]" style={{ ...heading, color: col("accent") }}>
              {dateScript(config.date)}
            </p>
            <p className={`mt-2 text-[0.58rem] ${CAPS}`} style={{ color: col("text") }}>
              {config.date.slice(0, 4)}
            </p>
            {config.city && (
              <p className={`mt-3 text-[0.5rem] ${CAPS}`} style={{ color: col("muted") }}>
                {config.city}
              </p>
            )}
          </HalfCard>
          <p className={`mt-10 text-center text-[0.5rem] opacity-85 ${CAPS}`} style={{ color: col("buttonText") }}>
            {block.tagline || "Scroll voor de details"}
          </p>
        </section>
      );

    case "countdown":
      return (
        <section data-block="countdown" className={wrap} style={{ background: col("background") }}>
          <Card tone="accent" className="px-6 py-9 text-center">
            <div style={{ color: col("buttonText") }}>
              {block.eyebrow && <p className={`mb-2 text-[0.52rem] opacity-80 ${CAPS}`}>{block.eyebrow}</p>}
              <SerifTitle color="buttonText" size="2.1rem">
                {block.title}
              </SerifTitle>
              <SunsetCountdown date={config.date} time={config.time} />
            </div>
          </Card>
        </section>
      );

    case "story":
      return (
        <section data-block="story" className={wrap} style={{ background: col("background") }}>
          <WavyCard>
            <div className="px-5 py-9 text-center" style={{ color: col("text") }}>
              {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
              <SerifTitle>{block.title}</SerifTitle>
              <div className="mx-auto mt-6 w-[82%] overflow-hidden" style={{ aspectRatio: "0.9", borderRadius: "999px 999px 0.9rem 0.9rem" }}>
                {block.photo ? (
                  <div className="relative h-full w-full">
                    <StoryImg src={block.photo} />
                  </div>
                ) : (
                  <div className="relative h-full w-full" style={{ background: col("background") }}>
                    <div className="absolute bottom-0 left-[12%] h-[66%] w-[52%]" style={{ background: col("surfaceAlt"), borderRadius: "999px 999px 0 0" }} />
                    <div className="absolute right-[10%] bottom-0 h-[44%] w-[34%]" style={{ background: col("accent"), borderRadius: "999px 999px 0 0" }} />
                  </div>
                )}
              </div>
              <p className={`mx-auto mt-6 max-w-[17rem] ${body}`} style={{ color: col("muted") }}>
                {rich(block.text)}
              </p>
            </div>
          </WavyCard>
        </section>
      );

    case "image":
      return (
        <section data-block={blockKey(block)} className={wrap} style={{ background: col("background") }}>
          <Card className="px-4 py-4 text-center">
            <BlockImage block={block} />
          </Card>
        </section>
      );

    case "text":
      return (
        <section data-block={blockKey(block)} className={wrap} style={{ background: col("background") }}>
          <Card className="px-6 py-9 text-center">
            {block.title && <SerifTitle>{block.title}</SerifTitle>}
            {block.text && (
              <p className={`mx-auto mt-4 max-w-[17rem] ${body}`} style={{ color: col("muted") }}>
                {rich(block.text)}
              </p>
            )}
            <TextCta block={block}>
              {(cta) => (
                <div className="mt-6">
                  <Button href={cta.href}>{cta.label}</Button>
                </div>
              )}
            </TextCta>
          </Card>
        </section>
      );

    case "program":
      return (
        <section data-block="program" className={wrap} style={{ background: col("background") }}>
          <Card tone="surfaceAlt" className="px-6 py-9">
            <div className="text-center">
              {block.eyebrow && <Eyebrow color="text">{block.eyebrow}</Eyebrow>}
              <SerifTitle>{block.title}</SerifTitle>
            </div>
            <ul className="mt-6">
              {block.items.map((item, i) => (
                <li
                  key={i}
                  className="grid grid-cols-[4.6rem_1fr] items-center gap-4 py-3.5"
                  style={i > 0 ? { borderTop: "1px solid color-mix(in srgb, var(--inv-accent) 28%, transparent)" } : undefined}
                >
                  <p className="text-[1.35rem] leading-none tabular-nums" style={{ ...heading, color: col("accent") }}>
                    {item.time}
                  </p>
                  <div>
                    <p className={`text-[0.64rem] leading-[1.4] ${CAPS}`} style={{ color: col("text") }}>
                      {item.title}
                    </p>
                    {item.subtitle && (
                      <p className="mt-1 text-[0.72rem] leading-[1.5]" style={{ color: col("muted") }}>
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      );

    case "location":
      return (
        <section data-block="location" className={wrap} style={{ background: col("background") }}>
          <Card className="px-6 py-9 text-center">
            {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
            <SerifTitle>{block.title}</SerifTitle>
            <LocationPhoto block={block} className="mt-5" />
            <p className={`mx-auto mt-4 max-w-[16rem] ${body}`} style={{ color: col("text") }}>
              {block.address}
            </p>
            <div className="mt-6">
              <Button href={mapsHref(block.mapsUrl, block.title, config.city)}>{block.routeLabel || "Bekijk route"}</Button>
            </div>
          </Card>
        </section>
      );

    case "dresscode":
      return (
        <section data-block="dresscode" className={wrap} style={{ background: col("background") }}>
          <Card tone="accent" className="px-6 py-9 text-center">
            <div style={{ color: col("buttonText") }}>
              {block.eyebrow && <p className={`mb-2 text-[0.52rem] opacity-80 ${CAPS}`}>{block.eyebrow}</p>}
              <SerifTitle color="buttonText">{block.title}</SerifTitle>
              <p className={`mx-auto mt-4 max-w-[16rem] ${body}`}>{rich(block.text)}</p>
              {block.colors.length > 0 && (
                <div className="mt-6 flex justify-center gap-3">
                  {block.colors.map((c, i) => (
                    <span key={i} className="size-6 rounded-full" style={{ background: c, boxShadow: "0 0 0 2px rgb(255 255 255 / .75)" }} />
                  ))}
                </div>
              )}
            </div>
          </Card>
        </section>
      );

    case "rsvp":
      return (
        <section data-block="rsvp" className="relative px-5 pt-6 pb-10" style={{ background: col("background") }}>
          <HalfCard tone="surface" className="w-[88%] px-6 pt-[4.6rem] pb-9 text-center">
            {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
            <SerifTitle size="2rem">{block.title}</SerifTitle>
            <p className={`mx-auto mt-3 max-w-[15rem] ${body}`} style={{ color: col("text") }}>
              {rich(block.text)}
            </p>
            <div className="mt-6">
              <Button>{block.buttonLabel}</Button>
            </div>
          </HalfCard>
        </section>
      );

    case "footer":
      return (
        <section data-block="footer" className="relative px-6 pt-14 pb-24 text-center" style={{ background: col("footerBackground"), color: col("footerText") }}>
          {block.closing && (
            <p className="text-[1.9rem] leading-none" style={script}>
              {block.closing}
            </p>
          )}
          <p className="mt-3 text-[2rem] leading-[1.12] text-balance" style={heading}>
            {config.partner1} <span className="whitespace-nowrap">&amp; {config.partner2}</span>
          </p>
          {block.contactEmail && <p className="mt-5 text-[0.7rem] opacity-80">{block.contactLabel || "Vragen? mail naar"} {block.contactEmail}</p>}
          <p className={`mt-3 text-[0.5rem] opacity-75 ${CAPS}`}>{[formatDateLong(config.date), config.city].filter(Boolean).join(" · ")}</p>
        </section>
      );
  }
}
