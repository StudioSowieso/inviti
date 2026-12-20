"use client";

import { rich } from "./rich-text";
import { BlockImage, LocationPhoto, TextCta } from "./block-extras";
import type { CSSProperties, ReactNode } from "react";
import { InvHeading, InvTitle } from "./inv-title";
import { blockKey, formatDateLong, mapsHref, nameScale } from "@/lib/invitation/format";
import type { Block, InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { useCountdown } from "./use-countdown";
import { Bloom, FloralCard, FloralRow, HalfMoon, STRIPES } from "./mandarijn-art";

/**
 * Stijl "mandarijn": een vrolijke, zonnige drukwerkset in oranje, geel en groen. Gele banen, een grote oranje
 * ovaal met witte hoofdletters, getekende bloemen, afgeronde kaarten en een halve cirkel als klepje.
 * Kleuren: background = papier, surface = wit, surfaceAlt = geel, accent = oranje, muted = groen, line = perzik,
 * footerBackground = donkergroen.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const display = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const sans = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const CAPS = "uppercase tracking-[0.22em]";
const body = "text-[0.88rem] leading-[1.75] whitespace-pre-line";
const peach = "color-mix(in srgb, var(--inv-accent) 14%, var(--inv-background))";

/** Titel: stevige hoofdletters in het koplettertype. */
function Title({ children, size = "1.9rem", color = "accent", className = "", style }: { children: ReactNode; size?: string; color?: keyof ThemeColors; className?: string; style?: CSSProperties }) {
  return (
    <InvHeading className={`leading-[1.08] tracking-[0.03em] uppercase text-balance ${className}`} style={{ ...display, fontWeight: 700, color: col(color), fontSize: size, ...style }}>
      {children}
    </InvHeading>
  );
}

function Eyebrow({ children, color = "muted", className = "" }: { children?: ReactNode; color?: keyof ThemeColors; className?: string }) {
  if (!children) return null;
  return (
    <p className={`mb-3 text-[0.6rem] font-medium ${CAPS} ${className}`} style={{ ...sans, color: col(color) }}>
      {children}
    </p>
  );
}

function Button({ children, href, light = false }: { children: ReactNode; href?: string; light?: boolean }) {
  const cls = "inline-block px-8 py-3.5 text-[0.62rem] font-semibold tracking-[0.24em] uppercase";
  const style = {
    ...sans,
    background: light ? col("surface") : col("buttonBackground"),
    color: light ? col("accent") : col("buttonText"),
    borderRadius: "var(--inv-radius)",
  } satisfies CSSProperties;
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

function Sec({ type, children, bg = "background", className = "", style }: { type: string; children: ReactNode; bg?: keyof ThemeColors; className?: string; style?: CSSProperties }) {
  return (
    <section data-block={type} className={`relative overflow-hidden px-7 py-14 text-center ${className}`} style={{ background: col(bg), color: col("text"), ...sans, ...style }}>
      {children}
    </section>
  );
}

function MandarijnCountdown({ date, time }: { date: string; time: string }) {
  const cells = useCountdown(date, time);
  return (
    <div className="mx-auto mt-8 grid max-w-[19rem] grid-cols-4 gap-2 rounded-[1.4rem] px-3 py-5 text-center" style={{ background: col("surface") }}>
      {cells.map(([value, label]) => (
        <div key={label}>
          <p className="text-[1.9rem] leading-none font-bold tabular-nums" style={{ ...display, color: col("accent") }}>
            {value}
          </p>
          <p className={`mt-2 text-[0.48rem] font-medium ${CAPS} tracking-[0.16em]`} style={{ ...sans, color: col("muted") }}>
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}

export function MandarijnBlockSection({ block, config }: { block: Block; config: InvitationConfig; index?: number }) {
  switch (block.type) {
    case "hero": {
      const k = nameScale(7, config.partner1, config.partner2);
      const date = formatDateLong(config.date);
      return (
        <section data-block="hero" className="relative overflow-hidden px-6 pt-10 pb-12 text-center" style={{ ...STRIPES, color: col("text"), ...sans }}>
          <div
            className="relative z-[1] mx-auto flex w-[88%] flex-col items-center justify-center px-6 py-16"
            style={{ background: col("accent"), color: col("surface"), borderRadius: "50% / 26%", aspectRatio: "4 / 5.1" }}
          >
            <InvTitle className={`max-w-[12rem] text-[0.6rem] leading-[1.7] font-medium ${CAPS}`} style={sans}>
              {block.eyebrow || "Wij gaan trouwen"}
            </InvTitle>
            <p className="mt-6 leading-[1.02] tracking-[0.03em] uppercase" style={{ ...display, fontWeight: 700, fontSize: `${2.7 * k}rem` }}>
              <span className="block">{config.partner1}</span>
              <span className="block text-[0.62em] leading-[1.15]">&amp;</span>
              <span className="block">{config.partner2}</span>
            </p>
            {config.city && (
              <p className={`mt-6 max-w-[11rem] text-[0.55rem] leading-[1.7] font-medium ${CAPS}`} style={sans}>
                {config.city}
              </p>
            )}
            <Bloom className="mt-4 w-7" style={{ ["--inv-surfaceAlt" as string]: "var(--inv-surface)", ["--inv-accent" as string]: "var(--inv-accent)" }} />
          </div>
          <div className="relative z-[2] mx-auto -mt-7 w-[78%] rounded-[1.1rem] px-4 py-4" style={{ background: col("surface"), boxShadow: "0 0.4rem 1.2rem -0.6rem rgb(80 40 10 / 0.35)" }}>
            <p className={`text-[0.62rem] font-semibold ${CAPS}`} style={{ ...sans, color: col("accent") }}>
              {date}
            </p>
            {config.time && (
              <p className={`mt-1 text-[0.58rem] ${CAPS}`} style={{ ...sans, color: col("muted") }}>
                {config.time} uur
              </p>
            )}
          </div>
        </section>
      );
    }

    case "countdown":
      return (
        <Sec type="countdown" bg="accent">
          <Eyebrow color="surface">{block.eyebrow}</Eyebrow>
          <Title color="surface">{block.title}</Title>
          <MandarijnCountdown date={config.date} time={config.time} />
        </Sec>
      );

    case "story":
      return (
        <Sec type="story">
          <FloralRow className="mx-auto mb-6 w-[78%]" />
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Title>{block.title}</Title>
          {block.photo && (
            <div className="relative mx-auto mt-9 w-[78%] rounded-[1.4rem] p-2" style={{ background: col("surface"), rotate: "-2deg", boxShadow: "0 0.6rem 1.4rem -0.8rem rgb(80 40 10 / 0.4)" }}>
              <div className="relative overflow-hidden rounded-[1rem]" style={{ aspectRatio: "4 / 5" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={block.photo} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              </div>
            </div>
          )}
          <p className={`mx-auto mt-9 max-w-[19rem] ${body}`} style={{ color: col("text") }}>
            {rich(block.text)}
          </p>
        </Sec>
      );

    case "image":
      return (
        <Sec type={blockKey(block)}>
          <BlockImage block={block} />
        </Sec>
      );

    case "text":
      return (
        <Sec type={blockKey(block)} bg="surface">
          {block.title && <Title>{block.title}</Title>}
          {block.text && (
            <p className={`mx-auto mt-5 max-w-[19rem] ${body}`} style={{ color: col("text") }}>
              {rich(block.text)}
            </p>
          )}
          <TextCta block={block}>{(cta) => <Button href={cta.href}>{cta.label}</Button>}</TextCta>
        </Sec>
      );

    case "program":
      return (
        <Sec type="program" style={{ background: peach }}>
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Title>{block.title}</Title>
          <ul className="mx-auto mt-8 max-w-[21rem] space-y-3 text-left">
            {block.items.map((item, i) => (
              <li key={i} className="flex items-stretch overflow-hidden rounded-[1.1rem]" style={{ background: col("surface") }}>
                <div className="grid w-[4.6rem] shrink-0 place-items-center px-1 text-center" style={{ background: col("surfaceAlt") }}>
                  <p className="text-[0.78rem] font-bold tracking-[0.08em]" style={{ ...display, color: col("accent") }}>
                    {item.time}
                  </p>
                </div>
                <div className="min-w-0 px-4 py-3.5">
                  <p className="text-[1.05rem] leading-[1.15] font-bold tracking-[0.03em] uppercase" style={{ ...display, color: col("accent") }}>
                    {item.title}
                  </p>
                  {item.subtitle && (
                    <p className="mt-1 text-[0.78rem] leading-[1.5]" style={{ color: col("muted") }}>
                      {item.subtitle}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Sec>
      );

    case "location":
      return (
        <Sec type="location">
          <div className="mx-auto max-w-[21rem] rounded-[1.6rem] px-6 py-10" style={{ background: col("surface"), outline: `2px solid ${col("line")}`, outlineOffset: "-0.55rem" }}>
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <Title>{block.title}</Title>
            <LocationPhoto block={block} className="mt-7" />
            <p className={`mx-auto mt-6 max-w-[16rem] ${body}`} style={{ color: col("text") }}>
              {block.address}
            </p>
            <div className="mt-7">
              <Button href={mapsHref(block.mapsUrl, block.title, config.city)}>{block.routeLabel || "Bekijk route"}</Button>
            </div>
          </div>
        </Sec>
      );

    case "dresscode":
      return (
        <Sec type="dresscode" bg="surface">
          <HalfMoon className="w-[58%] pb-4">
            <Bloom className="w-9" style={{ ["--inv-surfaceAlt" as string]: "var(--inv-surface)" }} />
          </HalfMoon>
          <Eyebrow className="mt-7">{block.eyebrow}</Eyebrow>
          <Title>{block.title}</Title>
          <p className={`mx-auto mt-5 max-w-[17rem] ${body}`} style={{ color: col("text") }}>
            {rich(block.text)}
          </p>
          {block.colors.length > 0 && (
            <div className="mt-7 flex justify-center gap-3">
              {block.colors.map((c, i) => (
                <span key={i} className="size-9 rounded-full" style={{ background: c, boxShadow: "0 0 0 3px var(--inv-surface), 0 0 0 5px var(--inv-accent)" }} />
              ))}
            </div>
          )}
        </Sec>
      );

    case "rsvp":
      return (
        <Sec type="rsvp" style={{ ...STRIPES }}>
          <div className="mx-auto max-w-[20rem] rounded-[0.7rem] p-2" style={{ background: peach }}>
            <div className="rounded-[0.4rem] px-6 py-10" style={{ background: col("accent"), color: col("surface") }}>
              <Eyebrow color="surface">{block.eyebrow}</Eyebrow>
              <InvHeading className="text-[2.6rem] leading-[1] font-bold tracking-[0.04em] uppercase text-balance" style={{ ...display, textShadow: `0.07em 0.07em 0 ${peach}` }}>
                {block.title}
              </InvHeading>
              <p className={`mx-auto mt-5 max-w-[14rem] ${body}`}>{rich(block.text)}</p>
              <div className="mt-7">
                <Button light>{block.buttonLabel}</Button>
              </div>
            </div>
          </div>
        </Sec>
      );

    case "footer":
      return (
        <section data-block="footer" className="relative px-7 pt-14 pb-24 text-center" style={{ background: col("footerBackground"), color: col("footerText"), ...sans }}>
          <FloralCard className="mx-auto mb-6 w-24 opacity-95" />
          {block.closing && <p className={`text-[0.6rem] font-medium opacity-85 ${CAPS}`}>{block.closing}</p>}
          <p className="mt-4 text-[1.7rem] leading-[1.1] font-bold tracking-[0.04em] uppercase" style={display}>
            <span className="block">{config.partner1}</span>
            <span className="block text-[0.7em]">&amp;</span>
            <span className="block">{config.partner2}</span>
          </p>
          {block.contactEmail && <p className="mt-6 text-[0.75rem] opacity-85">{block.contactLabel || "Vragen? mail naar"} {block.contactEmail}</p>}
        </section>
      );
  }
}
