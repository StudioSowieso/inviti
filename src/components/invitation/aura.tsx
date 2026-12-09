"use client";

import { BlockImage, LocationPhoto, TextCta } from "./block-extras";
import type { CSSProperties, ReactNode } from "react";
import { InvHeading, InvTitle } from "./inv-title";
import { blockKey, formatDateLong, mapsHref, nameScale } from "@/lib/invitation/format";
import type { Block, InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { useCountdown } from "./use-countdown";
import { AuraField, Orb, Sparkle } from "./aura-art";

/**
 * Stijl "aura": zachte, korrelige kleurverlopen (oranje, perzik, blauw, groen) met een lichte papieren kaart in het
 * midden, fijne serifnamen en dunne lijnen. Kleuren: background = papier, surface = kaart, accent = oranje,
 * surfaceAlt = perzik, envelope = hemelsblauw, footerBackground = diepgroen.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const display = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const sans = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const CAPS = "uppercase tracking-[0.24em]";
const body = "text-[0.86rem] leading-[1.8] whitespace-pre-line";

function Title({ children, size = "2rem", color = "text", className = "", style }: { children: ReactNode; size?: string; color?: keyof ThemeColors; className?: string; style?: CSSProperties }) {
  return (
    <InvHeading className={`leading-[1.1] text-balance ${className}`} style={{ ...display, color: col(color), fontSize: size, ...style }}>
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

function Rule({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`mx-auto block h-px w-9 ${className}`} style={{ background: "currentColor", opacity: 0.7 }} />;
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

function AuraCountdown({ date, time }: { date: string; time: string }) {
  const cells = useCountdown(date, time);
  return (
    <div className="mx-auto mt-9 grid max-w-[19rem] grid-cols-4 gap-2 px-1 text-center">
      {cells.map(([value, label]) => (
        <div key={label}>
          <p className="text-[2.1rem] leading-none tabular-nums" style={display}>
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

export function AuraBlockSection({ block, config }: { block: Block; config: InvitationConfig; index?: number }) {
  switch (block.type) {
    case "hero": {
      const k = nameScale(7, config.partner1, config.partner2);
      return (
        <AuraField className="px-6 py-10" style={{ color: col("text"), ...sans }}>
          <div className="mx-auto flex max-w-[22rem] flex-col items-center px-7 py-14 text-center" style={{ background: col("surface"), boxShadow: "0 1.2rem 2.4rem -1.4rem rgb(40 20 10 / 0.45)", minHeight: "33rem" }}>
            <InvTitle className={`text-[0.58rem] font-medium ${CAPS}`} style={{ ...sans, color: col("muted") }}>
              {block.eyebrow || "Wij gaan trouwen"}
            </InvTitle>
            <p className="mt-8 leading-[1.02]" style={{ ...display, fontSize: `${2.7 * k}rem` }}>
              <span className="block">{config.partner1}</span>
              <span className="block text-[0.5em] leading-[1.5]">&amp;</span>
              <span className="block">{config.partner2}</span>
            </p>
            <p className="mt-9 max-w-[13rem] text-[0.82rem] leading-[1.7]">Gaan trouwen en nodigen jullie uit voor hun bruiloft</p>
            <Rule className="mt-8" />
            <p className="mt-6 text-[1.15rem]" style={display}>
              {formatDateLong(config.date)}
            </p>
            <Rule className="mt-6" />
            {config.time && <p className={`mt-6 text-[0.62rem] ${CAPS}`}>{config.time} uur</p>}
            {config.city && <p className="mt-3 text-[0.8rem] leading-[1.6]">{config.city}</p>}
          </div>
        </AuraField>
      );
    }

    case "countdown":
      return (
        <AuraField flip className="px-7 py-16 text-center" style={{ color: col("surface") }}>
          <Eyebrow color="surface">{block.eyebrow}</Eyebrow>
          <Title color="surface" size="2.3rem">
            {block.title}
          </Title>
          <AuraCountdown date={config.date} time={config.time} />
        </AuraField>
      );

    case "story":
      return (
        <Sec type="story">
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Title>{block.title}</Title>
          {block.photo && (
            <div className="relative mx-auto mt-10 w-[74%]">
              <div aria-hidden="true" className="absolute -inset-6 -z-0 rounded-full opacity-80 blur-2xl" style={{ background: "radial-gradient(circle, var(--inv-accent), var(--inv-surfaceAlt) 60%, transparent 75%)" }} />
              <div className="relative overflow-hidden" style={{ aspectRatio: "4 / 5", borderRadius: "999px 999px 0.4rem 0.4rem" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={block.photo} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              </div>
            </div>
          )}
          <p className={`mx-auto mt-10 max-w-[19rem] ${body}`}>{block.text}</p>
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
          {block.text && <p className={`mx-auto mt-6 max-w-[19rem] ${body}`}>{block.text}</p>}
          <TextCta block={block}>{(cta) => <div className="mt-8"><Button href={cta.href}>{cta.label}</Button></div>}</TextCta>
        </Sec>
      );

    case "program":
      return (
        <AuraField className="px-6 py-16 text-center" style={{ color: col("text"), ...sans }}>
          <div className="mx-auto max-w-[22rem] px-6 py-12" style={{ background: col("surface"), boxShadow: "0 1.2rem 2.4rem -1.4rem rgb(40 20 10 / 0.45)" }}>
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <Title>{block.title}</Title>
            <ul className="mx-auto mt-8 max-w-[18rem] text-left">
              {block.items.map((item, i) => (
                <li key={i} className="flex gap-5 py-4" style={{ borderTop: i === 0 ? "none" : `1px solid ${col("line")}` }}>
                  <p className="w-12 shrink-0 pt-1 text-[0.62rem] font-medium tracking-[0.12em]" style={{ color: col("accent") }}>
                    {item.time}
                  </p>
                  <div className="min-w-0">
                    <p className="text-[1.15rem] leading-[1.2]" style={display}>
                      {item.title}
                    </p>
                    {item.subtitle && (
                      <p className="mt-1 text-[0.78rem] leading-[1.6]" style={{ color: col("muted") }}>
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </AuraField>
      );

    case "location":
      return (
        <Sec type="location">
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Title>{block.title}</Title>
          <LocationPhoto block={block} className="mx-auto mt-8 max-w-[21rem]" />
          <p className={`mx-auto mt-7 max-w-[16rem] ${body}`}>{block.address}</p>
          <div className="mt-8">
            <Button href={mapsHref(block.mapsUrl, block.title, config.city)}>Bekijk route</Button>
          </div>
        </Sec>
      );

    case "dresscode":
      return (
        <Sec type="dresscode" bg="surface">
          <div className="relative mx-auto w-[62%]" style={{ color: col("text") }}>
            <Orb />
            <Sparkle className="absolute -top-1 -right-3 w-4" />
            <Sparkle className="absolute -bottom-2 -left-2 w-3" />
          </div>
          <Eyebrow className="mt-9">{block.eyebrow}</Eyebrow>
          <Title>{block.title}</Title>
          <p className={`mx-auto mt-5 max-w-[17rem] ${body}`}>{block.text}</p>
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
        <AuraField className="px-7 py-20 text-center" style={{ color: col("surface"), ...sans }}>
          <Eyebrow color="surface">{block.eyebrow}</Eyebrow>
          <InvHeading className="mx-auto max-w-[18rem] text-[2.8rem] leading-[1.02] text-balance" style={display}>
            {block.title}
          </InvHeading>
          <p className={`mx-auto mt-6 max-w-[16rem] ${body}`}>{block.text}</p>
          <div className="mt-9">
            <Button light>{block.buttonLabel}</Button>
          </div>
        </AuraField>
      );

    case "footer":
      return (
        <AuraField flip className="px-7 pt-16 pb-24 text-center" style={{ color: col("surface"), ...sans }}>
          {block.closing && <p className={`text-[0.58rem] font-medium ${CAPS}`}>{block.closing}</p>}
          <p className="mt-5 text-[1.9rem] leading-[1.1]" style={display}>
            <span className="block">{config.partner1}</span>
            <span className="block text-[0.55em] leading-[1.6]">&amp;</span>
            <span className="block">{config.partner2}</span>
          </p>
          {block.contactEmail && <p className="mt-7 text-[0.75rem] opacity-90">Vragen? mail naar {block.contactEmail}</p>}
        </AuraField>
      );
  }
}
