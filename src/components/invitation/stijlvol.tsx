"use client";

import { rich } from "./rich-text";
import { BlockImage, TextCta, LocationPhoto } from "./block-extras";
import type { CSSProperties, ReactNode } from "react";
import { InvHeading, InvTitle } from "./inv-title";
import { blockKey, mapsHref, nameScale } from "@/lib/invitation/format";
import type { Block, InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { HERO_PLACEHOLDER } from "@/lib/invitation/placeholders";
import { useCountdown } from "./use-countdown";
import { ArchPhoto, Hair, Rule } from "./stijlvol-art";

/**
 * Stijl "stijlvol": een rustige, elegante drukwerkkaart op crèmekleurig papier. Foto's in een pil, boog of ovaal met
 * een dun kader, jullie namen in gespatieerde hoofdletters met een klein handschrift-"en" ertussen, dunne lijnen en
 * een datum met de dag in het midden.
 * Kleuren: background = papier, surface = lichter papier, surfaceAlt = taupe vlak, accent = inkt, text = lopende tekst.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;
const serif = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const sans = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const CAPS = "uppercase tracking-[0.28em]";
/** Voorbeeldfoto in het beginscherm zolang er geen eigen foto is gekozen (dezelfde als bij Lago). */
export const STIJLVOL_HERO_PHOTO = HERO_PLACEHOLDER;
const body = "text-[0.88rem] leading-[1.8] whitespace-pre-line";

/** Titel in gespatieerde hoofdletters. */
function Title({ children, size = "1.55rem", className = "", style }: { children: ReactNode; size?: string; className?: string; style?: CSSProperties }) {
  return (
    <InvHeading className={`leading-[1.25] tracking-[0.2em] uppercase text-balance ${className}`} style={{ ...serif, fontWeight: 500, color: col("accent"), fontSize: size, ...style }}>
      {children}
    </InvHeading>
  );
}

/** Het kleine handschrift boven een titel. */
function Eyebrow({ children, className = "" }: { children?: ReactNode; className?: string }) {
  if (!children) return null;
  return (
    <p className={`mb-1 text-[1.55rem] leading-none ${className}`} style={{ ...script, color: col("muted") }}>
      {children}
    </p>
  );
}

/** Het kleine handschrift-"en" tussen twee namen. */
function And({ size = "1.9rem", children = "en" }: { size?: string; children?: ReactNode }) {
  return (
    <span className="block normal-case" style={{ ...script, fontSize: size, lineHeight: 0.9, letterSpacing: 0, margin: "0.2rem 0" }}>
      {children}
    </span>
  );
}

function Button({ children, href, outline = false }: { children: ReactNode; href?: string; outline?: boolean }) {
  const cls = "inline-block px-8 py-3 text-[0.6rem] font-medium tracking-[0.26em] uppercase";
  const style = {
    ...sans,
    background: outline ? "transparent" : col("buttonBackground"),
    color: outline ? col("accent") : col("buttonText"),
    border: `1px solid ${col("buttonBackground")}`,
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

function Sec({ type, children, bg = "background", className = "" }: { type: string; children: ReactNode; bg?: keyof ThemeColors; className?: string }) {
  return (
    <section data-block={type} className={`relative overflow-hidden px-7 py-14 text-center ${className}`} style={{ background: col(bg), color: col("text"), ...sans }}>
      {children}
    </section>
  );
}

const MONTHS = ["JAN", "FEB", "MRT", "APR", "MEI", "JUN", "JUL", "AUG", "SEP", "OKT", "NOV", "DEC"];

/** Dag van de week, dag, maand en jaar van de trouwdag, zoals ze op de kaart staan. */
function dateParts(date: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const weekday = new Intl.DateTimeFormat("nl-NL", { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, mo - 1, d))).toUpperCase();
  return { weekday, day: String(d), month: MONTHS[mo - 1] ?? "", year: String(y) };
}

/** "12.09.2027" */
export function dotDate(date: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}

/** Weekdag | dag met maand en jaar | tijd, tussen twee korte lijnen. */
function DateBlock({ date, time }: { date: string; time: string }) {
  const p = dateParts(date);
  if (!p) return null;
  const side = `text-[0.6rem] ${CAPS} tracking-[0.2em]`;
  return (
    <div className="mt-8" style={{ color: col("text") }}>
      <Rule />
      <div className="my-4 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <p className={`text-right ${side}`} style={sans}>
          {p.weekday}
        </p>
        <div className="border-x px-5 text-center leading-none" style={{ borderColor: col("accent") }}>
          <p className="text-[0.55rem] tracking-[0.3em]" style={{ ...sans, color: col("muted") }}>
            {p.month}
          </p>
          <p className="my-1.5 text-[2.5rem] font-medium tabular-nums" style={{ ...serif, color: col("accent") }}>
            {p.day}
          </p>
          <p className="text-[0.55rem] tracking-[0.3em]" style={{ ...sans, color: col("muted") }}>
            {p.year}
          </p>
        </div>
        <p className={`text-left ${side}`} style={sans}>
          {time}
        </p>
      </div>
      <Rule />
    </div>
  );
}

function StijlCountdown({ date, time }: { date: string; time: string }) {
  const cells = useCountdown(date, time);
  return (
    <div className="mx-auto mt-9 grid max-w-[19rem] grid-cols-4 divide-x text-center" style={{ borderColor: col("line") }}>
      {cells.map(([value, label]) => (
        <div key={label} style={{ borderColor: col("accent") }}>
          <p className="text-[2.1rem] leading-none font-medium tabular-nums" style={{ ...serif, color: col("accent") }}>
            {value}
          </p>
          <p className={`mt-2 text-[0.5rem] ${CAPS} tracking-[0.2em]`} style={{ ...sans, color: col("muted") }}>
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}

export function StijlvolBlockSection({ block, config }: { block: Block; config: InvitationConfig; index?: number }) {
  switch (block.type) {
    case "hero": {
      const k = nameScale(7, config.partner1, config.partner2);
      const heroPhoto = block.photo;
      return (
        <section data-block="hero" className="relative overflow-hidden px-8 pt-12 pb-14 text-center" style={{ background: col("background"), color: col("text"), ...sans }}>
          <InvTitle className="text-[1.9rem] leading-none" style={{ ...script, color: col("muted") }}>
            {block.eyebrow || "Wij gaan trouwen"}
          </InvTitle>
          {heroPhoto ? (
            <>
              <Hair dot="bottom" className="mt-5 h-9" />
              <ArchPhoto src={heroPhoto} shape="pill" ratio="1 / 1.55" className="mx-auto w-[64%] max-w-[15rem]" />
              <Hair dot="top" className="h-9" />
            </>
          ) : (
            <Hair className="mt-5 h-9" />
          )}
          <p className="mt-6 leading-[1.2] tracking-[0.22em] uppercase" style={{ ...serif, fontWeight: 500, color: col("accent"), fontSize: `${1.9 * k}rem` }}>
            <span className="block">{config.partner1}</span>
            <And size={`${2.1 * k}rem`} />
            <span className="block">{config.partner2}</span>
          </p>
          <DateBlock date={config.date} time={config.time} />
          {config.city && (
            <p className={`mt-5 text-[0.6rem] ${CAPS} tracking-[0.22em]`} style={{ ...sans, color: col("muted") }}>
              {config.city}
            </p>
          )}
        </section>
      );
    }

    case "countdown":
      return (
        <Sec type="countdown" bg="surface">
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Title>{block.title}</Title>
          <Rule className="mt-5" />
          <StijlCountdown date={config.date} time={config.time} />
        </Sec>
      );

    case "story":
      return (
        <Sec type="story">
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Title>{block.title}</Title>
          {block.photo && <ArchPhoto src={block.photo} shape="arch" ratio="4 / 5" className="mx-auto mt-10 w-[72%]" />}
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
        <Sec type={blockKey(block)}>
          {block.title && <Title>{block.title}</Title>}
          {block.text && (
            <p className={`mx-auto mt-6 max-w-[19rem] ${body}`} style={{ color: col("text") }}>
              {rich(block.text)}
            </p>
          )}
          <TextCta block={block}>{(cta) => <Button href={cta.href} outline>{cta.label}</Button>}</TextCta>
        </Sec>
      );

    case "program":
      return (
        <Sec type="program" bg="surface">
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Title>{block.title}</Title>
          <ul className="mt-8">
            {block.items.map((item, i) => (
              <li key={i}>
                {i > 0 && <Hair className="my-5 h-8" />}
                <p className={`text-[0.65rem] ${CAPS} tracking-[0.24em]`} style={{ ...sans, color: col("muted") }}>
                  {item.time}
                </p>
                <p className="mt-1.5 text-[1.5rem] leading-[1.15] font-medium" style={{ ...serif, color: col("accent") }}>
                  {item.title}
                </p>
                {item.subtitle && (
                  <p className="mx-auto mt-1 max-w-[17rem] text-[0.8rem] leading-[1.55]" style={{ color: col("muted") }}>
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
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Title>{block.title}</Title>
          <Rule className="mt-6" />
          <LocationPhoto block={block} shape="arch" className="mt-7" />
          <p className={`mx-auto mt-6 max-w-[17rem] ${body}`} style={{ color: col("text") }}>
            {block.address}
          </p>
          <div className="mt-7">
            <Button href={mapsHref(block.mapsUrl, block.title, config.city)} outline>
              {block.routeLabel || "Bekijk route"}
            </Button>
          </div>
        </Sec>
      );

    case "dresscode":
      return (
        <Sec type="dresscode" bg="surface">
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Title>{block.title}</Title>
          <Rule className="mt-6" />
          <p className={`mx-auto mt-6 max-w-[17rem] ${body}`} style={{ color: col("text") }}>
            {rich(block.text)}
          </p>
          {block.colors.length > 0 && (
            <div className="mt-7 flex justify-center gap-3">
              {block.colors.map((c, i) => (
                <span key={i} className="size-7 rounded-full" style={{ background: c, boxShadow: "0 0 0 3px var(--inv-surface), 0 0 0 4px var(--inv-accent)" }} />
              ))}
            </div>
          )}
        </Sec>
      );

    case "rsvp":
      return (
        <Sec type="rsvp">
          <div className="mx-auto max-w-[19rem] border px-6 pt-20 pb-12" style={{ borderColor: col("accent"), borderRadius: "999px 999px 0 0" }}>
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <Title size="1.7rem">{block.title}</Title>
            <p className={`mx-auto mt-5 max-w-[14rem] ${body}`} style={{ color: col("text") }}>
              {rich(block.text)}
            </p>
            <div className="mt-8">
              <Button>{block.buttonLabel}</Button>
            </div>
          </div>
        </Sec>
      );

    case "footer":
      return (
        <section data-block="footer" className="relative px-7 pt-16 pb-24 text-center" style={{ background: col("footerBackground"), color: col("footerText"), ...sans }}>
          {block.closing && <p className="text-[1.6rem] leading-none opacity-90" style={script}>{block.closing}</p>}
          <p className="mt-5 text-[1.5rem] leading-[1.2] tracking-[0.22em] uppercase" style={{ ...serif, fontWeight: 500 }}>
            <span className="block">{config.partner1}</span>
            <And size="1.7rem" />
            <span className="block">{config.partner2}</span>
          </p>
          <Rule className="mt-7" style={{ background: col("footerText") }} />
          {block.contactEmail && <p className="mt-6 text-[0.75rem] opacity-85">{block.contactLabel || "Vragen? mail naar"} {block.contactEmail}</p>}
          <p className={`mt-3 text-[0.58rem] opacity-80 ${CAPS}`}>{dotDate(config.date)}</p>
        </section>
      );
  }
}
