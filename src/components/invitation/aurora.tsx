"use client";

import { rich } from "./rich-text";
import { BlockImage, LocationPhoto, TextCta } from "./block-extras";
import type { CSSProperties, ReactNode } from "react";
import { InvHeading, InvTitle } from "./inv-title";
import { blockKey, formatDateLong, mapsHref, nameScale } from "@/lib/invitation/format";
import type { Block, InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { useCountdown } from "./use-countdown";
import { AuroraField } from "./aurora-art";

/**
 * Stijl "aurora": grote, zachte kleurverlopen met korrel (oranje, roze, geel, blauw, groen) waar de tekst direct
 * op staat in dun wit serif, afgewisseld met lichte papieren kaarten, dunne lijnen en een gloeiende bol.
 * Kleuren: background = papier, surface = kaart, accent = oranje, surfaceAlt = roze, line = geel,
 * envelope = hemelsblauw, footerBackground = diepgroen. De dunne schrijftekst (scriptFont) is een licht serif.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const display = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const thin = { fontFamily: "var(--inv-script)", fontWeight: 500 } satisfies CSSProperties;
const sans = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const CAPS = "uppercase tracking-[0.26em]";
const body = "text-[0.86rem] leading-[1.8] whitespace-pre-line";
const glow = { textShadow: "0 0 1.4rem rgb(120 50 20 / 0.28)" } satisfies CSSProperties;

function Title({ children, size = "2.1rem", color = "text", className = "", style }: { children: ReactNode; size?: string; color?: keyof ThemeColors; className?: string; style?: CSSProperties }) {
  return (
    <InvHeading className={`leading-[1.08] text-balance ${className}`} style={{ ...display, color: col(color), fontSize: size, ...style }}>
      {children}
    </InvHeading>
  );
}

/** Dunne grote tekst op een kleurverloop, zoals "You're Amazing". */
function Light({ children, size = "3rem", className = "", style }: { children: ReactNode; size?: string; className?: string; style?: CSSProperties }) {
  return (
    <InvHeading className={`leading-[1.02] text-balance ${className}`} style={{ ...thin, fontSize: size, ...glow, ...style }}>
      {children}
    </InvHeading>
  );
}

function Eyebrow({ children, color = "muted", className = "" }: { children?: ReactNode; color?: keyof ThemeColors; className?: string }) {
  if (!children) return null;
  return (
    <p className={`mb-4 text-[0.58rem] font-medium ${CAPS} ${className}`} style={{ ...sans, color: col(color) }}>
      {children}
    </p>
  );
}

/** Een groot, hol woord op de achtergrond, zoals "HAPPINESS" op het affiche. */
function Outline({ children, color = "accent" }: { children?: ReactNode; color?: keyof ThemeColors }) {
  if (!children) return null;
  return (
    <p
      aria-hidden="true"
      className="mb-2 text-[2.4rem] leading-none tracking-[0.04em] whitespace-nowrap uppercase"
      style={{ ...display, color: "transparent", WebkitTextStroke: `1px ${col(color)}`, opacity: 0.75 }}
    >
      {children}
    </p>
  );
}

function Hair({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`block h-px w-full ${className}`} style={{ background: "currentColor", opacity: 0.6 }} />;
}

function Button({ children, href, light = false }: { children: ReactNode; href?: string; light?: boolean }) {
  const cls = "inline-block px-8 py-3.5 text-[0.6rem] font-medium tracking-[0.26em] uppercase";
  const style = {
    ...sans,
    background: light ? col("surface") : col("buttonBackground"),
    color: light ? col("text") : col("buttonText"),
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
    <section data-block={type} className={`relative overflow-hidden px-7 py-16 text-center ${className}`} style={{ background: col(bg), color: col("text"), ...sans, ...style }}>
      {children}
    </section>
  );
}

function AuroraCountdown({ date, time }: { date: string; time: string }) {
  const cells = useCountdown(date, time);
  return (
    <div className="mx-auto mt-10 grid max-w-[19rem] grid-cols-4 gap-2 text-center" style={glow}>
      {cells.map(([value, label]) => (
        <div key={label}>
          <p className="text-[2.2rem] leading-none tabular-nums" style={thin}>
            {value}
          </p>
          <p className={`mt-2 text-[0.46rem] font-medium ${CAPS} tracking-[0.18em]`} style={sans}>
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}

export function AuroraBlockSection({ block, config }: { block: Block; config: InvitationConfig; index?: number }) {
  switch (block.type) {
    case "hero": {
      const k = nameScale(7, config.partner1, config.partner2);
      return (
        <AuroraField className="px-[12%] pt-[16%] pb-[12%]" style={{ color: col("text"), ...sans }}>
          <div className="flex flex-col items-center px-5 py-12 text-center" style={{ background: col("surface"), boxShadow: "0 1rem 2rem -1.2rem rgb(40 20 10 / 0.5)", minHeight: "30rem" }}>
            <InvTitle className={`text-[0.55rem] font-medium ${CAPS}`} style={{ ...sans, color: col("muted") }}>
              {block.eyebrow || "Wij gaan trouwen"}
            </InvTitle>
            <p className="mt-8 leading-[1.02]" style={{ ...display, fontSize: `${2.4 * k}rem` }}>
              <span className="block">{config.partner1}</span>
              <span className="block text-[0.5em] leading-[1.5]">&amp;</span>
              <span className="block">{config.partner2}</span>
            </p>
            <p className="mt-9 max-w-[12rem] text-[0.78rem] leading-[1.7]">{block.tagline || "Nodigen jullie uit voor hun bruiloft"}</p>
            <span aria-hidden="true" className="mt-8 block h-px w-9" style={{ background: "currentColor" }} />
            <p className="mt-5 text-[1.05rem]" style={display}>
              {formatDateLong(config.date)}
            </p>
            <span aria-hidden="true" className="mt-5 block h-px w-9" style={{ background: "currentColor" }} />
            {config.time && <p className={`mt-5 text-[0.58rem] ${CAPS}`}>{config.time} uur</p>}
            {config.city && <p className="mt-2 text-[0.78rem] leading-[1.6]">{config.city}</p>}
          </div>
        </AuroraField>
      );
    }

    case "countdown":
      return (
        <AuroraField shade variant={1} className="px-7 py-20 text-center" style={{ color: col("surface"), ...sans }}>
          <Hair className="mx-auto mb-10 max-w-[19rem]" />
          <Eyebrow color="surface">{block.eyebrow}</Eyebrow>
          <Light size="2.9rem">{block.title}</Light>
          <AuroraCountdown date={config.date} time={config.time} />
          <Hair className="mx-auto mt-10 max-w-[19rem]" />
        </AuroraField>
      );

    case "story":
      return (
        <Sec type="story">
          <Outline>{block.eyebrow}</Outline>
          <Title>{block.title}</Title>
          {block.photo && (
            <div className="relative mx-auto mt-10 w-[74%]">
              <div aria-hidden="true" className="absolute -inset-4 rounded-full opacity-45 blur-2xl" style={{ background: "radial-gradient(circle, var(--inv-surfaceAlt), var(--inv-line) 60%, transparent 78%)" }} />
              <div className="relative overflow-hidden" style={{ aspectRatio: "4 / 5", borderRadius: "999px 999px 0.4rem 0.4rem" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={block.photo} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              </div>
            </div>
          )}
          <p className={`mx-auto mt-12 max-w-[19rem] ${body}`}>{rich(block.text)}</p>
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
          {block.text && <p className={`mx-auto mt-6 max-w-[19rem] ${body}`}>{rich(block.text)}</p>}
          <TextCta block={block}>{(cta) => <div className="mt-8"><Button href={cta.href}>{cta.label}</Button></div>}</TextCta>
        </Sec>
      );

    case "program":
      return (
        <AuroraField shade={0.12} variant={2} className="px-7 py-20 text-center" style={{ color: col("surface"), ...sans }}>
          <Eyebrow color="surface">{block.eyebrow}</Eyebrow>
          <Light size="2.7rem">{block.title}</Light>
          <ul className="mx-auto mt-10 max-w-[20rem] text-left" style={{ textShadow: "0 0 1rem rgb(70 25 10 / 0.5), 0 1px 2px rgb(70 25 10 / 0.35)" }}>
            {block.items.map((item, i) => (
              <li key={i} className="flex gap-5 py-5" style={{ borderTop: "1px solid color-mix(in srgb, currentColor 60%, transparent)", borderBottom: i === block.items.length - 1 ? "1px solid color-mix(in srgb, currentColor 60%, transparent)" : "none" }}>
                <p className="w-12 shrink-0 pt-2 text-[0.66rem] font-semibold tracking-[0.12em]">{item.time}</p>
                <div className="min-w-0">
                  <p className="text-[1.5rem] leading-[1.1]" style={{ ...thin, fontWeight: 600 }}>
                    {item.title}
                  </p>
                  {item.subtitle && <p className="mt-1.5 text-[0.8rem] leading-[1.6] font-medium">{item.subtitle}</p>}
                </div>
              </li>
            ))}
          </ul>
        </AuroraField>
      );

    case "location":
      return (
        <Sec type="location">
          <Outline color="muted">{block.eyebrow}</Outline>
          <Title>{block.title}</Title>
          <LocationPhoto block={block} className="mx-auto mt-8 max-w-[21rem]" />
          <p className={`mx-auto mt-7 max-w-[16rem] ${body}`}>{block.address}</p>
          <div className="mt-8">
            <Button href={mapsHref(block.mapsUrl, block.title, config.city)}>{block.routeLabel || "Bekijk route"}</Button>
          </div>
        </Sec>
      );

    case "dresscode":
      return (
        <Sec type="dresscode" bg="surface">
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Title size="2.6rem">{block.title}</Title>
          <p className={`mx-auto mt-5 max-w-[17rem] ${body}`}>{rich(block.text)}</p>
          {block.colors.length > 0 && (
            <div className="mt-8 flex justify-center gap-3">
              {block.colors.map((c, i) => (
                <span key={i} className="size-9 rounded-full" style={{ background: c, boxShadow: "0 0 0 1px var(--inv-line)" }} />
              ))}
            </div>
          )}
        </Sec>
      );

    case "rsvp":
      return (
        <AuroraField variant={2} className="px-[12%] pt-[16%] pb-[12%]" style={{ color: col("text"), ...sans }}>
          <div className="flex flex-col items-center px-5 py-14 text-center" style={{ background: col("surface"), boxShadow: "0 1rem 2rem -1.2rem rgb(40 20 10 / 0.5)" }}>
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <Title size="2.6rem" className="mx-auto max-w-[14rem]">
              {block.title}
            </Title>
            <span aria-hidden="true" className="mt-7 block h-px w-9" style={{ background: "currentColor" }} />
            <p className={`mx-auto mt-7 max-w-[14rem] ${body}`}>{rich(block.text)}</p>
            <div className="mt-9">
              <Button>{block.buttonLabel}</Button>
            </div>
          </div>
        </AuroraField>
      );

    case "footer":
      return (
        <AuroraField block="footer" shade variant={1} className="px-7 pt-20 pb-28 text-center" style={{ color: col("surface"), ...sans }}>
          {block.closing && <p className={`text-[0.58rem] font-medium ${CAPS}`}>{block.closing}</p>}
          <Light size="2.6rem" className="mt-6">
            <span className="block">{config.partner1}</span>
            <span className="block text-[0.5em] leading-[1.6]">&amp;</span>
            <span className="block">{config.partner2}</span>
          </Light>
          {block.contactEmail && <p className="mt-8 text-[0.75rem]" style={glow}>{block.contactLabel || "Vragen? mail naar"} {block.contactEmail}</p>}
        </AuroraField>
      );
  }
}
