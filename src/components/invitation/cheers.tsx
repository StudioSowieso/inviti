"use client";

import { rich } from "./rich-text";
import { HERO_PLACEHOLDER } from "@/lib/invitation/placeholders";
import { BlockImage, TextCta, LocationPhoto } from "./block-extras";
import type { CSSProperties, ReactNode } from "react";
import { InvHeading, InvTitle } from "./inv-title";
import { blockKey, mapsHref, nameScale } from "@/lib/invitation/format";
import type { Block, InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { useCountdown } from "./use-countdown";
import { Heart, WavyPhoto } from "./cheers-art";

/**
 * Stijl "cheers": een kleurrijke kaart op crèmepapier. Een handgeschreven stift-lettertype in felle kleur voor koppen,
 * een slab-serif in kapitalen voor de datum en lopende tekst, een zwart-wit foto met een golvend kader en
 * tekst die er speels overheen valt.
 * Kleuren: background = papier, accent = stiftkleur (koppen), text = lopende tekst, surfaceAlt = kaderkleur.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const marker = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const slab = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const CAPS = "uppercase tracking-[0.2em] font-semibold";

function Marker({ children, size = "2.6rem", color = "accent", className = "", style }: { children: ReactNode; size?: string; color?: keyof ThemeColors; className?: string; style?: CSSProperties }) {
  return (
    <InvHeading className={`leading-[1.02] ${className}`} style={{ ...marker, color: col(color), fontSize: size, ...style }}>
      {children}
    </InvHeading>
  );
}

function Button({ children, href }: { children: ReactNode; href?: string }) {
  const cls = "inline-block px-6 py-2.5 text-[0.6rem] font-semibold tracking-[0.2em] uppercase";
  const style = { ...slab, background: col("buttonBackground"), color: col("buttonText"), borderRadius: "var(--inv-radius)" } satisfies CSSProperties;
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

function Sec({ type, children, bg = "background", className = "" }: { type: string; children: ReactNode; bg?: keyof ThemeColors; className?: string }) {
  return (
    <section data-block={type} className={`relative overflow-hidden px-7 py-12 ${className}`} style={{ background: col(bg), color: col("text"), ...slab }}>
      {children}
    </section>
  );
}

const body = "text-[0.9rem] leading-[1.7] whitespace-pre-line";

/** "ZATERDAG" en "29.08.2030", zoals op het voorbeeld. */
export function dateLines(date: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return { day: "", dots: "" };
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return { day: new Intl.DateTimeFormat("nl-NL", { weekday: "long", timeZone: "UTC" }).format(d).toUpperCase(), dots: `${m[3]}.${m[2]}.${m[1]}` };
}

function CheersCountdown({ date, time }: { date: string; time: string }) {
  const cells = useCountdown(date, time);
  return (
    <div className="mt-7 grid grid-cols-4 text-center">
      {cells.map(([value, label]) => (
        <div key={label}>
          <p className="text-[1.9rem] leading-none font-semibold tabular-nums" style={{ ...slab, color: col("text") }}>
            {value}
          </p>
          <p className={`mt-2 text-[0.5rem] ${CAPS}`} style={{ color: col("muted") }}>
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}

/** Voorbeeldfoto in het beginscherm zolang er geen eigen foto is gekozen (dezelfde als bij Lago en Stijlvol). */
export const CHEERS_HERO_PHOTO = HERO_PLACEHOLDER;

export function CheersBlockSection({ block, config }: { block: Block; config: InvitationConfig; index?: number }) {
  switch (block.type) {
    case "hero": {
      const k = nameScale(7, config.partner1, config.partner2);
      const { day, dots } = dateLines(config.date);
      return (
        <section data-block="hero" className="relative overflow-hidden px-7 pt-14 pb-12" style={{ background: col("background"), color: col("text"), ...slab }}>
          <InvTitle className="text-center leading-[1.02]" style={{ ...marker, color: col("accent"), fontSize: "2.7rem" }}>
            {block.eyebrow || "Jullie zijn uitgenodigd"}
          </InvTitle>
          <div className="relative mt-5">
            <WavyPhoto src={block.photo} mono={false} className="mx-auto w-[82%]" />
            {/* de namen vallen over de onderrand van het kader */}
            <p
              className="absolute -bottom-[3.2rem] left-[-1%] leading-[0.98] -rotate-[5deg]"
              style={{ ...marker, color: col("accent"), fontSize: `${3.1 * k}rem`, textShadow: "0 0 0.5rem var(--inv-background), 0 0 0.25rem var(--inv-background)" }}
            >
              <span className="block">{config.partner1}</span>
              <span className="block pl-[1.4em]">
                <span className="mr-[0.15em]">&amp;</span>
                {config.partner2}
                <Heart className="ml-2 inline-block w-[0.45em] align-baseline" style={{ color: col("surfaceAlt") }} />
              </span>
            </p>
          </div>
          <div className="mt-[7.4rem] text-right text-[1.1rem] leading-[1.45] ">
            <p className={CAPS} style={{ color: col("text") }}>
              {day}
            </p>
            <p className="tracking-[0.18em] font-semibold" style={{ color: col("text") }}>
              {dots}
            </p>
            {config.city && (
              <p className={`mt-1 text-[0.6rem] ${CAPS}`} style={{ color: col("muted") }}>
                {config.city}
              </p>
            )}
          </div>
        </section>
      );
    }

    case "countdown":
      return (
        <Sec type="countdown" className="text-center">
          {block.eyebrow && (
            <p className={`mb-2 text-[0.6rem] ${CAPS}`} style={{ color: col("muted") }}>
              {block.eyebrow}
            </p>
          )}
          <Marker>{block.title}</Marker>
          <CheersCountdown date={config.date} time={config.time} />
        </Sec>
      );

    case "story":
      return (
        <Sec type="story">
          {block.eyebrow && (
            <p className={`mb-1 text-[0.6rem] ${CAPS}`} style={{ color: col("muted") }}>
              {block.eyebrow}
            </p>
          )}
          <Marker size="2.8rem" className="-rotate-2">
            {block.title}
          </Marker>
          {block.photo && <WavyPhoto src={block.photo} mono={false} className="mx-auto mt-6 w-[78%]" />}
          <p className={`mt-6 ml-auto max-w-[19rem] text-right ${body}`} style={{ color: col("text") }}>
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
        <Sec type={blockKey(block)} className="text-center">
          {block.title && <Marker size="2.8rem">{block.title}</Marker>}
          {block.text && (
            <p className={`mx-auto mt-4 max-w-[19rem] ${body}`} style={{ color: col("text") }}>
              {rich(block.text)}
            </p>
          )}
          <TextCta block={block}>{(cta) => <Button href={cta.href}>{cta.label}</Button>}</TextCta>
        </Sec>
      );

    case "program":
      return (
        <Sec type="program" className="text-center">
          {block.eyebrow && (
            <p className={`mb-1 text-[0.6rem] ${CAPS}`} style={{ color: col("muted") }}>
              {block.eyebrow}
            </p>
          )}
          <Marker size="2.8rem">{block.title}</Marker>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-9 gap-y-7">
            {block.items.map((item, i) => (
              <li key={i} className="min-w-[6.5rem]">
                <p className="text-[1.75rem] leading-none" style={{ ...marker, color: col("accent") }}>
                  {item.title}
                </p>
                <p className="mt-1.5 text-[0.9rem] font-semibold tracking-[0.12em]" style={{ color: col("text") }}>
                  {item.time}
                </p>
                {item.subtitle && (
                  <p className="mx-auto mt-1 max-w-[9rem] text-[0.75rem] leading-[1.45]" style={{ color: col("muted") }}>
                    {item.subtitle}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Sec>
      );

    case "location":
      return (
        <Sec type="location">
          {block.eyebrow && (
            <p className={`mb-1 text-[0.6rem] ${CAPS}`} style={{ color: col("muted") }}>
              {block.eyebrow}
            </p>
          )}
          <Marker size="2.8rem" className="-rotate-1">
            {block.title}
          </Marker>
          <LocationPhoto block={block} className="mt-5" />
          <p className={`mt-4 max-w-[17rem] ${body}`} style={{ color: col("text") }}>
            {block.address}
          </p>
          <div className="mt-6">
            <Button href={mapsHref(block.mapsUrl, block.title, config.city)}>{block.routeLabel || "Bekijk route"}</Button>
          </div>
        </Sec>
      );

    case "dresscode":
      return (
        <Sec type="dresscode" className="text-center">
          {block.eyebrow && (
            <p className={`mb-1 text-[0.6rem] ${CAPS}`} style={{ color: col("muted") }}>
              {block.eyebrow}
            </p>
          )}
          <Marker size="2.8rem">{block.title}</Marker>
          <p className={`mx-auto mt-4 max-w-[17rem] ${body}`} style={{ color: col("text") }}>
            {rich(block.text)}
          </p>
          {block.colors.length > 0 && (
            <div className="mt-6 flex justify-center gap-3">
              {block.colors.map((c, i) => (
                <span key={i} className="size-7 rounded-full" style={{ background: c, boxShadow: "0 0 0 2px var(--inv-background), 0 0 0 3px var(--inv-line)" }} />
              ))}
            </div>
          )}
        </Sec>
      );

    case "rsvp":
      return (
        <Sec type="rsvp" className="text-center">
          {block.eyebrow && (
            <p className={`mb-1 text-[0.6rem] ${CAPS}`} style={{ color: col("muted") }}>
              {block.eyebrow}
            </p>
          )}
          <Marker size="3.2rem">{block.title}</Marker>
          <p className={`mx-auto mt-4 max-w-[17rem] ${body}`} style={{ color: col("text") }}>
            {rich(block.text)}
          </p>
          <div className="mt-7">
            <Button>{block.buttonLabel}</Button>
          </div>
        </Sec>
      );

    case "footer":
      return (
        <section data-block="footer" className="relative px-7 pt-14 pb-24 text-center" style={{ background: col("footerBackground"), color: col("footerText"), ...slab }}>
          {block.closing && (
            <p className="text-[1.9rem] leading-none" style={marker}>
              {block.closing}
            </p>
          )}
          <p className="mt-3 text-[2.6rem] leading-[1.05] text-balance" style={marker}>
            {config.partner1} <span className="whitespace-nowrap">&amp; {config.partner2}</span>
          </p>
          {block.contactEmail && <p className="mt-5 text-[0.75rem] opacity-85">{block.contactLabel || "Vragen? mail naar"} {block.contactEmail}</p>}
          <p className={`mt-3 text-[0.55rem] opacity-80 ${CAPS}`}>{dateLines(config.date).dots}</p>
        </section>
      );
  }
}
