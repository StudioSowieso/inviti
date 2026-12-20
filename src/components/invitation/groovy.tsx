"use client";

import { rich } from "./rich-text";
import { BlockImage, LocationPhoto, TextCta } from "./block-extras";
import type { CSSProperties, ReactNode } from "react";
import { InvHeading, InvTitle } from "./inv-title";
import { blockKey, formatDateLong, mapsHref, nameScale } from "@/lib/invitation/format";
import type { Block, InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { useCountdown } from "./use-countdown";
import { Daisy, Stack, WavyCard } from "./groovy-art";

/**
 * Stijl "groovy": een jaren-zeventigdrukwerkset. Kaarten met een golvende lila rand, grote gestapelde letters op
 * klaproosrood, madeliefjes en een mix van lila, flamingo, olijf en babyblauw. Kleuren: background = crème,
 * surface = wit, accent = klaproos, surfaceAlt = lila, line = flamingo, envelope = babyblauw, footerBackground = olijf.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const display = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;
const sans = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const body = "text-[0.86rem] leading-[1.75] whitespace-pre-line";
const small = "text-[0.6rem] font-medium uppercase tracking-[0.2em]";

function Title({ children, size = "2.2rem", color = "accent", className = "", style }: { children: ReactNode; size?: string; color?: keyof ThemeColors | "white"; className?: string; style?: CSSProperties }) {
  return (
    <InvHeading className={`leading-[1.05] text-balance ${className}`} style={{ ...display, color: color === "white" ? "#fff" : col(color), fontSize: size, ...style }}>
      {children}
    </InvHeading>
  );
}

function Eyebrow({ children, color = "muted", className = "" }: { children?: ReactNode; color?: string; className?: string }) {
  if (!children) return null;
  return (
    <p className={`mb-3 ${small} ${className}`} style={{ ...sans, color }}>
      {children}
    </p>
  );
}

function Button({ children, href, light = false }: { children: ReactNode; href?: string; light?: boolean }) {
  const cls = "inline-block px-8 py-3.5 text-[0.62rem] font-semibold tracking-[0.22em] uppercase";
  const style = {
    ...sans,
    background: light ? "#fff" : col("buttonBackground"),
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

function Sec({ type, children, bg = "background", color, className = "", style }: { type: string; children: ReactNode; bg?: string; color?: string; className?: string; style?: CSSProperties }) {
  return (
    <section data-block={type} className={`relative overflow-hidden px-7 py-16 text-center ${className}`} style={{ background: bg, color: color ?? col("text"), ...sans, ...style }}>
      {children}
    </section>
  );
}

function GroovyCountdown({ date, time }: { date: string; time: string }) {
  const cells = useCountdown(date, time);
  return (
    <div className="mx-auto mt-9 grid max-w-[20rem] grid-cols-4 gap-2 text-center">
      {cells.map(([value, label]) => (
        <div key={label} className="rounded-[1.1rem] px-1 py-3" style={{ background: col("surfaceAlt"), color: col("text") }}>
          <p className="text-[1.7rem] leading-none tabular-nums" style={{ ...display, color: col("accent") }}>
            {value}
          </p>
          <p className="mt-1.5 text-[0.46rem] font-semibold uppercase tracking-[0.14em]" style={sans}>
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}

export function GroovyBlockSection({ block, config }: { block: Block; config: InvitationConfig; index?: number }) {
  switch (block.type) {
    case "hero": {
      const k = nameScale(7, config.partner1, config.partner2);
      return (
        <Sec type="hero" bg={`color-mix(in srgb, ${col("line")} 22%, ${col("background")})`} className="px-8 py-12">
          <WavyCard className="mx-auto max-w-[21rem]" strokeWidth={11}>
            <div className="flex min-h-[31rem] flex-col items-center px-9 py-16 text-center">
              <InvTitle className="max-w-[13rem] text-[0.62rem] leading-[1.7]" style={{ ...sans, color: col("muted"), letterSpacing: "0.08em" }}>
                {block.eyebrow || "Samen met onze families nodigen we je uit"}
              </InvTitle>
              <p className="mt-7 leading-[0.98]" style={{ ...display, color: col("accent"), fontSize: `${2.5 * k}rem` }}>
                <span className="block">{config.partner1}</span>
                <span className="block text-[0.9em]" style={{ ...script, color: col("accent") }}>
                  &amp;
                </span>
                <span className="block">{config.partner2}</span>
              </p>
              <p className="mt-8 text-[1.1rem]" style={{ ...display, color: col("muted") }}>
                {formatDateLong(config.date)}
              </p>
              {config.time && (
                <p className="mt-1 text-[0.8rem]" style={{ color: col("muted") }}>
                  {config.time} uur
                </p>
              )}
              {config.city && (
                <p className="mt-6 text-[1.4rem] leading-tight" style={{ ...display, color: col("accent") }}>
                  {config.city}
                </p>
              )}
              <p className="mt-auto pt-8 text-[1rem]" style={{ ...script, color: col("accent") }}>
                {block.tagline || "good times to follow"}
              </p>
            </div>
          </WavyCard>
        </Sec>
      );
    }

    case "countdown":
      return (
        <Sec type="countdown" bg={col("accent")} color="#fff">
          <Eyebrow color="#fff">{block.eyebrow}</Eyebrow>
          <Title color="white" size="2.6rem">
            {block.title}
          </Title>
          <GroovyCountdown date={config.date} time={config.time} />
        </Sec>
      );

    case "story":
      return (
        <Sec type="story" bg={col("surfaceAlt")}>
          <Eyebrow color={col("text")}>{block.eyebrow}</Eyebrow>
          <Title size="2.2rem">{block.title}</Title>
          {block.photo && (
            <WavyCard className="mx-auto mt-9 w-[80%]" stroke="#fff" fill="#fff" strokeWidth={14}>
              <div className="p-5">
                <div className="relative overflow-hidden rounded-[1.2rem]" style={{ aspectRatio: "4 / 5" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={block.photo} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                </div>
              </div>
            </WavyCard>
          )}
          <p className={`mx-auto mt-9 max-w-[19rem] ${body}`}>{rich(block.text)}</p>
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
        <Sec type={blockKey(block)} bg={col("surface")}>
          {block.title && <Title>{block.title}</Title>}
          {block.text && <p className={`mx-auto mt-5 max-w-[19rem] ${body}`}>{rich(block.text)}</p>}
          <TextCta block={block}>{(cta) => <div className="mt-7"><Button href={cta.href}>{cta.label}</Button></div>}</TextCta>
        </Sec>
      );

    case "program":
      return (
        <Sec type="program" bg={col("accent")} color="#fff" className="text-left">
          <div className="mx-auto flex max-w-[21rem] gap-5">
            <Stack word={(block.title.match(/[A-Za-zÀ-ÿ]+/)?.[0] ?? "Party").slice(0, 10)} size="3.2rem" className="shrink-0" style={{ color: "#fff" }} />
            <div className="min-w-0 pt-2">
              <Eyebrow color="#fff">{block.eyebrow}</Eyebrow>
              <ul className="space-y-5">
                {block.items.map((item, i) => (
                  <li key={i}>
                    <p className="text-[0.66rem] font-semibold tracking-[0.18em]" style={{ color: col("surfaceAlt") }}>
                      {item.time}
                    </p>
                    <p className="mt-0.5 text-[1.35rem] leading-[1.1]" style={display}>
                      {item.title}
                    </p>
                    {item.subtitle && <p className="mt-1 text-[0.8rem] leading-[1.5] opacity-95">{item.subtitle}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Sec>
      );

    case "location":
      return (
        <Sec type="location" bg={col("background")}>
          <WavyCard className="mx-auto max-w-[22rem]" fill={col("envelope")} stroke="#fff" strokeWidth={10}>
            <div className="px-7 py-12 text-center">
              <Eyebrow color={col("text")}>{block.eyebrow}</Eyebrow>
              <Title>{block.title}</Title>
              <LocationPhoto block={block} className="mt-6" />
              <p className={`mx-auto mt-6 max-w-[16rem] ${body}`} style={{ color: col("text") }}>
                {block.address}
              </p>
              <div className="mt-7">
                <Button href={mapsHref(block.mapsUrl, block.title, config.city)}>{block.routeLabel || "Bekijk route"}</Button>
              </div>
            </div>
          </WavyCard>
        </Sec>
      );

    case "dresscode":
      return (
        <Sec type="dresscode" bg={`color-mix(in srgb, ${col("line")} 45%, #fff)`} color={col("text")}>
          <Daisy className="absolute -top-3 -left-4 w-20 rotate-12" />
          <Daisy className="absolute right-4 bottom-5 w-12 -rotate-6" />
          <Eyebrow color={col("muted")}>{block.eyebrow}</Eyebrow>
          <Title size="2.5rem">{block.title}</Title>
          <p className={`mx-auto mt-5 max-w-[17rem] ${body}`}>{rich(block.text)}</p>
          {block.colors.length > 0 && (
            <div className="mt-7 flex justify-center gap-3">
              {block.colors.map((c, i) => (
                <span key={i} className="size-10 rounded-full" style={{ background: c, boxShadow: "0 0 0 3px #fff" }} />
              ))}
            </div>
          )}
        </Sec>
      );

    case "rsvp":
      return (
        <Sec type="rsvp" bg={col("surfaceAlt")} className="text-left">
          <div className="mx-auto flex max-w-[21rem] gap-5">
            <Stack word="rsvp" size="4.6rem" className="shrink-0" style={{ color: "#fff" }} />
            <div className="min-w-0 pt-3">
              <Eyebrow color={col("accent")}>{block.eyebrow}</Eyebrow>
              <Title size="1.9rem">{block.title}</Title>
              <p className={`mt-4 ${body}`}>{rich(block.text)}</p>
              <div className="mt-6">
                <Button>{block.buttonLabel}</Button>
              </div>
            </div>
          </div>
        </Sec>
      );

    case "footer":
      return (
        <section data-block="footer" className="relative overflow-hidden px-7 pt-14 pb-24 text-center" style={{ background: col("footerBackground"), color: col("footerText"), ...sans }}>
          <Daisy className="mx-auto mb-5 w-10" />
          {block.closing && <p className="text-[1.5rem] leading-none" style={{ ...script, color: col("surfaceAlt") }}>{block.closing}</p>}
          <p className="mt-4 text-[1.9rem] leading-[1.05]" style={display}>
            <span className="block">{config.partner1}</span>
            <span className="block text-[0.8em]" style={script}>&amp;</span>
            <span className="block">{config.partner2}</span>
          </p>
          {block.contactEmail && <p className="mt-6 text-[0.75rem]">{block.contactLabel || "Vragen? mail naar"} {block.contactEmail}</p>}
        </section>
      );
  }
}
