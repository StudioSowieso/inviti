"use client";

import { rich } from "./rich-text";
import { BlockImage, TextCta, LocationPhoto } from "./block-extras";
import type { CSSProperties, ReactNode } from "react";
import { InvHeading, InvTitle } from "./inv-title";
import { blockKey, mapsHref, nameScale } from "@/lib/invitation/format";
import type { Block, InvitationConfig, ThemeColors } from "@/lib/invitation/types";
import { HERO_PLACEHOLDER } from "@/lib/invitation/placeholders";
import { useCountdown } from "./use-countdown";
import { HandCircle, MonoPhoto, Rule, Tape } from "./zwartwit-art";

/**
 * Stijl "zwartwit": een rustige, fotogerichte kaart in zwart-wit, zoals een moderne save the date. Grote, dunne
 * handschrift-titels die over de rand van een zwart-wit foto vallen, kleine hoofdletters met veel letterruimte,
 * dunne lijnen, plakband en een kalender met de trouwdag omcirkeld.
 * Kleuren: background = papier, surface = wit, surfaceAlt = greige, accent = inkt (titels), text = lopende tekst.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;
const serif = { fontFamily: "var(--inv-heading)" } satisfies CSSProperties;
const sans = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;
const CAPS = "uppercase tracking-[0.28em]";
/** Voorbeeldfoto in het beginscherm zolang er geen eigen foto is gekozen (dezelfde als bij Lago). */
export const ZWARTWIT_HERO_PHOTO = HERO_PLACEHOLDER;
const body = "text-[0.88rem] leading-[1.75] whitespace-pre-line";

/** Titel in hoge hoofdletters met veel contrast, zoals op een moderne save the date. */
function Script({ children, size = "2.1rem", className = "", style }: { children: ReactNode; size?: string; className?: string; style?: CSSProperties }) {
  return (
    <InvHeading className={`leading-[1.05] tracking-[0.01em] uppercase text-balance ${className}`} style={{ ...serif, fontWeight: 400, color: col("accent"), fontSize: size, ...style }}>
      {children}
    </InvHeading>
  );
}

/** Het sierlijke "&" of "en" tussen twee namen, als handschrift tussen de hoofdletters. */
function Amp({ size = "2.6rem" }: { size?: string }) {
  return (
    <span className="block normal-case" style={{ ...script, fontSize: size, lineHeight: 0.8, margin: "0.15rem 0" }}>
      &amp;
    </span>
  );
}

function Eyebrow({ children, className = "" }: { children?: ReactNode; className?: string }) {
  if (!children) return null;
  return (
    <p className={`mb-3 text-[0.58rem] ${CAPS} ${className}`} style={{ ...sans, color: col("muted") }}>
      {children}
    </p>
  );
}

function Button({ children, href, outline = false }: { children: ReactNode; href?: string; outline?: boolean }) {
  const cls = "inline-block px-7 py-3 text-[0.6rem] font-medium tracking-[0.26em] uppercase";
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
    <section data-block={type} className={`relative overflow-hidden px-7 py-14 ${className}`} style={{ background: col(bg), color: col("text"), ...sans }}>
      {children}
    </section>
  );
}

/** "12.09.2027" */
export function dotDate(date: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}

/** De maand van de trouwdag: titel, lege plekken voor de eerste week (maandag eerst) en de dagen. */
function monthOf(date: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const first = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay();
  const title = new Intl.DateTimeFormat("nl-NL", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, mo - 1, 1))).toUpperCase();
  return { title, blanks: (first + 6) % 7, days: new Date(Date.UTC(y, mo, 0)).getUTCDate(), day: d };
}

const WEEKDAYS = ["M", "D", "W", "D", "V", "Z", "Z"];

function Calendar({ date }: { date: string }) {
  const month = monthOf(date);
  if (!month) return null;
  return (
    <div className="mx-auto mt-8 w-full max-w-[17rem]">
      <p className={`text-[0.65rem] ${CAPS}`} style={{ ...serif, color: col("text") }}>
        {month.title}
      </p>
      <div className="mt-4 grid grid-cols-7 gap-y-1.5 text-center text-[0.8rem]" style={serif}>
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="pb-1 text-[0.62rem]" style={{ color: col("muted") }}>
            {d}
          </span>
        ))}
        {Array.from({ length: month.blanks }, (_, i) => (
          <span key={`b${i}`} />
        ))}
        {Array.from({ length: month.days }, (_, i) => {
          const n = i + 1;
          const mark = n === month.day;
          return (
            <span key={n} className="relative grid h-7 place-items-center tabular-nums" style={{ color: col("text") }}>
              {mark && <HandCircle className="absolute -inset-[0.15rem] h-[calc(100%+0.3rem)] w-[calc(100%+0.3rem)]" style={{ color: col("accent"), overflow: "visible" }} />}
              {n}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function MonoCountdown({ date, time }: { date: string; time: string }) {
  const cells = useCountdown(date, time);
  return (
    <div className="mt-9 grid grid-cols-4 border-t pt-6 text-center" style={{ borderColor: col("line") }}>
      {cells.map(([value, label]) => (
        <div key={label}>
          <p className="text-[2rem] leading-none font-light tabular-nums" style={{ ...serif, color: col("text") }}>
            {value}
          </p>
          <p className={`mt-2 text-[0.5rem] ${CAPS}`} style={{ ...sans, color: col("muted") }}>
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}

export function ZwartwitBlockSection({ block, config }: { block: Block; config: InvitationConfig; index?: number }) {
  switch (block.type) {
    case "hero": {
      const k = nameScale(6, config.partner1, config.partner2);
      const heroPhoto = block.photo;
      return (
        <section data-block="hero" className="relative overflow-hidden px-6 pt-12 pb-14" style={{ background: col("background"), color: col("text"), ...sans }}>
          <InvTitle className={`text-[0.6rem] ${CAPS}`} style={{ ...sans, color: col("text") }}>
            {block.eyebrow || "Wij gaan trouwen"}
          </InvTitle>
          <p
            className={`relative z-10 mt-9 leading-[0.98] tracking-[0.01em] uppercase ${heroPhoto ? "-mb-[0.7rem]" : "mb-2"}`}
            style={{ ...serif, color: col("accent"), fontSize: `${3.4 * k}rem`, textShadow: "0 0 0.7rem var(--inv-background), 0 0 0.3rem var(--inv-background)" }}
          >
            <span className="block">{config.partner1}</span>
            <Amp size={`${3 * k}rem`} />
            <span className="block">{config.partner2}</span>
          </p>
          {heroPhoto && <MonoPhoto src={heroPhoto} ratio="1 / 1.04" mono={false} />}
          <div className="mt-5 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className={`text-[0.66rem] ${CAPS} tracking-[0.2em]`} style={{ ...sans, color: col("text") }}>
                {config.partner1} + {config.partner2}
              </p>
              <span className="my-2 block h-px w-[min(100%,11rem)]" style={{ background: col("text") }} />
              {config.city && (
                <p className={`text-[0.58rem] ${CAPS} tracking-[0.2em]`} style={{ ...sans, color: col("muted") }}>
                  {config.city}
                </p>
              )}
            </div>
            <p className="shrink-0 text-[1.3rem] leading-none tracking-[0.16em]" style={{ ...serif, color: col("accent") }}>
              {dotDate(config.date)}
            </p>
          </div>
        </section>
      );
    }

    case "countdown":
      return (
        <Sec type="countdown" bg="surface" className="text-center">
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Script size="2.1rem">{block.title}</Script>
          <Calendar date={config.date} />
          <MonoCountdown date={config.date} time={config.time} />
        </Sec>
      );

    case "story":
      return (
        <Sec type="story">
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Script size="2.1rem">
            {block.title}
          </Script>
          {block.photo && (
            <div className="relative mx-auto mt-8 w-[84%]">
              <Tape className="absolute -top-3 left-1/2 z-10 w-[38%] -translate-x-1/2 -rotate-3" />
              <MonoPhoto src={block.photo} ratio="4 / 5" mono={false} />
            </div>
          )}
          <p className={`mt-8 max-w-[19rem] ${body}`} style={{ color: col("text") }}>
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
          {block.title && <Script size="2.1rem">{block.title}</Script>}
          {block.text && (
            <p className={`mx-auto mt-5 max-w-[19rem] ${body}`} style={{ color: col("text") }}>
              {rich(block.text)}
            </p>
          )}
          <TextCta block={block}>{(cta) => <Button href={cta.href} outline>{cta.label}</Button>}</TextCta>
        </Sec>
      );

    case "program":
      return (
        <Sec type="program" bg="surface">
          <div className="text-center">
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <Script size="2.1rem">{block.title}</Script>
          </div>
          <ul className="mt-9">
            {block.items.map((item, i) => (
              <li key={i} className="grid grid-cols-[4.6rem_1fr] items-baseline gap-4 border-t py-5 last:border-b" style={{ borderColor: col("line") }}>
                <p className="text-[0.78rem] tracking-[0.16em]" style={{ ...sans, color: col("text") }}>
                  {item.time}
                </p>
                <div>
                  <p className="text-[1.45rem] leading-[1.1] font-light" style={{ ...serif, color: col("accent") }}>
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
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Script size="2.1rem">
            {block.title}
          </Script>
          <Rule className="mt-6" />
          <LocationPhoto block={block} className="mt-6" />
          <p className={`mt-5 max-w-[17rem] ${body}`} style={{ color: col("text") }}>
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
        <Sec type="dresscode" bg="surface" className="text-center">
          <Eyebrow>{block.eyebrow}</Eyebrow>
          <Script size="2.1rem">{block.title}</Script>
          <p className={`mx-auto mt-5 max-w-[17rem] ${body}`} style={{ color: col("text") }}>
            {rich(block.text)}
          </p>
          {block.colors.length > 0 && (
            <div className="mt-7 flex justify-center gap-3">
              {block.colors.map((c, i) => (
                <span key={i} className="size-7 rounded-full" style={{ background: c, boxShadow: "0 0 0 3px var(--inv-surface), 0 0 0 4px var(--inv-line)" }} />
              ))}
            </div>
          )}
        </Sec>
      );

    case "rsvp":
      return (
        <Sec type="rsvp" className="text-center">
          <div className="border px-5 py-12" style={{ borderColor: col("accent") }}>
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <Script size="2.5rem">{block.title}</Script>
            <p className={`mx-auto mt-5 max-w-[16rem] ${body}`} style={{ color: col("text") }}>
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
          {block.closing && <p className={`text-[0.6rem] ${CAPS} opacity-80`}>{block.closing}</p>}
          <p className="mt-4 text-[2.3rem] leading-[1] tracking-[0.01em] uppercase" style={serif}>
            <span className="block">{config.partner1}</span>
            <Amp size="2.3rem" />
            <span className="block">{config.partner2}</span>
          </p>
          <Rule className="mx-auto mt-7" style={{ background: col("footerText"), opacity: 0.6 }} />
          {block.contactEmail && <p className="mt-6 text-[0.75rem] opacity-85">{block.contactLabel || "Vragen? mail naar"} {block.contactEmail}</p>}
          <p className={`mt-3 text-[0.58rem] opacity-80 ${CAPS}`}>{dotDate(config.date)}</p>
        </section>
      );
  }
}
