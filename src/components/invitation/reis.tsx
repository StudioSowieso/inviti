"use client";

import { rich } from "./rich-text";
import type { CSSProperties, ReactNode } from "react";
import { BlockImage, TextCta, LocationPhoto } from "./block-extras";
import { InvHeading, InvTitle } from "./inv-title";
import { Barcode, FlightPath, Globe, Heart, Plane, Stamp } from "./reis-art";
import { StoryImg } from "./story-photo";
import { useCountdown } from "./use-countdown";
import { blockKey, formatDateLong, mapsHref, monogram } from "@/lib/invitation/format";
import type { Block, InvitationConfig, ThemeColors } from "@/lib/invitation/types";

/**
 * Stijl "reis": de uitnodiging als reisticket. Crème tickets met gekartelde randen en een scheurlijn op een
 * donkerblauwe achtergrond, een wereldbol, gestippelde vluchtroutes, poststempels, een kalender met een hartje
 * op de datum en een tijdlijn.
 * Kleuren: footerBackground = het donkerblauw achter alles, footerText = crème letters daarop, surface = het
 * ticketpapier, text = inkt op het ticket, accent = het rode hartje. Alle maten staan in cqw.
 */

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const heading = { fontFamily: "var(--inv-heading)", fontWeight: 500, fontVariantNumeric: "lining-nums" } satisfies CSSProperties;
const script = { fontFamily: "var(--inv-script)" } satisfies CSSProperties;
const body = { fontFamily: "var(--inv-body)" } satisfies CSSProperties;

const NIGHT = col("footerBackground");
const CREAM = col("footerText");
const INK = col("text");
const mix = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

const CONTAINER: CSSProperties = { containerType: "inline-size" };

/** Kleine hoofdletters met letterruimte. */
export const caps = (size: number, spacing = 0.22): CSSProperties => ({ ...body, textTransform: "uppercase", fontSize: `${size}cqw`, letterSpacing: `${spacing}em`, lineHeight: 1.5 });

/** Datum als 12.09.2027. */
export function numericDate(date: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}

/** Lettergrootte (in cqw) van de namen, zodat de langste naam op het ticket past. */
export function nameSize(...names: string[]) {
  const longest = Math.max(4, ...names.map((n) => n.length));
  return Math.min(13.5, 68 / (longest * 0.72));
}

/** Tekst voor de ronde stempel: de namen, of de voorletters als ze te lang zijn. */
export function stampNames(a: string, b: string) {
  const both = `${a} & ${b}`;
  return both.length <= 17 ? both : monogram(a, b, " & ");
}

// ---------- Ticket ----------

const SCALLOPS = [14.5, 23.4, 32.3, 41.2, 50, 58.8, 67.7, 76.6, 85.5];

function Bite({ style, size }: { style: CSSProperties; size: number }) {
  return <span aria-hidden="true" className="absolute z-[1] rounded-full" style={{ width: `${size}cqw`, height: `${size}cqw`, background: NIGHT, ...style }} />;
}

/** Crème ticket met gekartelde boven- en onderrand en ronde hoeken die naar binnen buigen. */
export function Ticket({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`relative text-center ${className}`} style={{ background: col("surface"), color: INK, ...style }}>
      {(["top", "bottom"] as const).map((edge) => (
        <div key={edge}>
          {SCALLOPS.map((x) => (
            <Bite key={x} size={4.4} style={{ [edge]: "-2.2cqw", left: `calc(${x}% - 2.2cqw)` }} />
          ))}
          <Bite size={9} style={{ [edge]: "-4.5cqw", left: "-4.5cqw" }} />
          <Bite size={9} style={{ [edge]: "-4.5cqw", right: "-4.5cqw" }} />
        </div>
      ))}
      {children}
    </div>
  );
}

/** Scheurlijn met een inkeping links en rechts. */
export function Perforation() {
  return (
    <div aria-hidden="true" className="relative" style={{ height: "7cqw" }}>
      <div className="absolute" style={{ left: "6cqw", right: "6cqw", top: "3.4cqw", borderTop: `0.45cqw dashed ${mix(INK, 55)}` }} />
      <Bite size={6.4} style={{ top: "0.3cqw", left: "-3.2cqw" }} />
      <Bite size={6.4} style={{ top: "0.3cqw", right: "-3.2cqw" }} />
    </div>
  );
}

/** Een blok op de donkerblauwe achtergrond. */
function Night({ type, children, pad = "13cqw 9cqw" }: { type: string; children: ReactNode; pad?: string }) {
  return (
    <section data-block={type} className="relative overflow-hidden text-center" style={{ background: NIGHT, color: CREAM, ...CONTAINER }}>
      <div className="relative" style={{ padding: pad }}>
        {children}
      </div>
    </section>
  );
}

/** Een blok met een ticket op de donkerblauwe achtergrond. */
function TicketBlock({ type, children, pad = "7cqw 6cqw" }: { type: string; children: ReactNode; pad?: string }) {
  return (
    <section data-block={type} className="relative overflow-hidden" style={{ background: NIGHT, ...CONTAINER }}>
      <div className="relative" style={{ padding: pad }}>
        {children}
      </div>
    </section>
  );
}

function Title({ title, eyebrow, size = 8.4 }: { title: string; eyebrow?: string; size?: number }) {
  return (
    <header className="text-center">
      {eyebrow && <p style={{ ...caps(2.8, 0.28), opacity: 0.75, marginBottom: "3cqw" }}>{eyebrow}</p>}
      <InvHeading className="uppercase" style={{ ...heading, fontSize: `${size}cqw`, lineHeight: 1.12, letterSpacing: "0.03em" }}>
        {title}
      </InvHeading>
      <span aria-hidden="true" className="mx-auto block" style={{ width: "9cqw", height: "0.35cqw", marginTop: "4cqw", background: "currentColor", opacity: 0.6 }} />
    </header>
  );
}

function Text({ children }: { children: ReactNode }) {
  return (
    <p className="mx-auto whitespace-pre-line" style={{ ...body, fontSize: "3.9cqw", lineHeight: 1.8, maxWidth: "74cqw", marginTop: "5cqw", opacity: 0.9 }}>
      {children}
    </p>
  );
}

/** `solid` = gevuld (op het ticket), anders een lijnknop (op donkerblauw). */
function Button({ children, href, solid = false, wide = false }: { children: ReactNode; href?: string; solid?: boolean; wide?: boolean }) {
  const style: CSSProperties = {
    ...caps(3, 0.24),
    color: solid ? col("surface") : CREAM,
    background: solid ? INK : "transparent",
    border: `0.3cqw solid ${solid ? INK : CREAM}`,
    borderRadius: "var(--inv-radius)",
    padding: "3.6cqw 8cqw",
    width: wide ? "100%" : undefined,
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

/** Twee vakjes naast elkaar, zoals op een instapkaart. */
function Fields({ rows }: { rows: [string, string][][] }) {
  const rule = `0.25cqw solid ${mix(INK, 40)}`;
  return (
    <dl className="text-left" style={{ border: rule, borderRadius: "1cqw" }}>
      {rows.map((cells, r) => (
        <div key={r} className="grid" style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))`, borderTop: r ? rule : undefined }}>
          {cells.map(([label, value], i) => (
            <div key={label} style={{ borderLeft: i ? rule : undefined, padding: "2.6cqw 3cqw" }}>
              <dt style={{ ...caps(2.2, 0.16), opacity: 0.65 }}>{label}</dt>
              <dd className="uppercase [overflow-wrap:anywhere]" style={{ ...body, fontSize: "3.6cqw", lineHeight: 1.4, letterSpacing: "0.04em", marginTop: "0.8cqw" }}>
                {value}
              </dd>
            </div>
          ))}
        </div>
      ))}
    </dl>
  );
}

// ---------- Kalender en aftellen ----------

const WEEKDAYS = ["ma", "di", "wo", "do", "vr", "za", "zo"];

/** De maand van de trouwdag met een hartje op de datum. */
function Calendar({ date }: { date: string }) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return null;
  const [y, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const offset = (new Date(Date.UTC(y, month - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, month, 0)).getUTCDate();
  const title = new Intl.DateTimeFormat("nl-NL", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, month - 1, 1)));
  return (
    <div role="img" aria-label={`Kalender: ${formatDateLong(date)}`} style={{ background: col("surface"), color: INK, borderRadius: "4cqw", padding: "6cqw 5cqw 5cqw" }}>
      <p className="uppercase" style={{ ...heading, fontSize: "5.6cqw", letterSpacing: "0.1em" }}>
        {title}
      </p>
      <div className="grid grid-cols-7 text-center" style={{ marginTop: "4cqw", rowGap: "1cqw" }}>
        {WEEKDAYS.map((d) => (
          <span key={d} style={{ ...caps(2.4, 0.08), opacity: 0.6, paddingBottom: "1.4cqw" }}>
            {d}
          </span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`leeg-${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => i + 1).map((d) => (
          <span key={d} className="relative grid place-items-center tabular-nums" style={{ ...body, fontSize: "3.4cqw", height: "7.4cqw", color: d === day ? col("surface") : undefined, fontWeight: d === day ? 600 : 400 }}>
            {d === day && <Heart className="inv-pulse absolute" style={{ width: "9.4cqw", color: col("accent") }} />}
            <span className="relative">{d}</span>
          </span>
        ))}
      </div>
      <div style={{ borderTop: `0.35cqw dashed ${mix(INK, 45)}`, marginTop: "4cqw", paddingTop: "4cqw" }}>
        <p style={{ ...caps(2.5, 0.28), opacity: 0.7 }}>Zet in je agenda</p>
        <p style={{ ...heading, fontSize: "9cqw", lineHeight: 1.15, letterSpacing: "0.06em", marginTop: "1cqw" }}>{numericDate(date)}</p>
      </div>
    </div>
  );
}

function Countdown({ date, time }: { date: string; time: string }) {
  const cells = useCountdown(date, time);
  return (
    <div className="grid grid-cols-4 text-center" style={{ marginTop: "8cqw" }}>
      {cells.map(([value, label], i) => (
        <div key={label} style={{ borderLeft: i ? `0.25cqw solid ${mix(CREAM, 35)}` : undefined }}>
          <p className="tabular-nums" style={{ ...heading, fontSize: "9cqw", lineHeight: 1 }}>
            {value}
          </p>
          <p style={{ ...caps(2.1, 0.14), opacity: 0.75, marginTop: "2cqw" }}>{label}</p>
        </div>
      ))}
    </div>
  );
}

// ---------- Blokken ----------

export function ReisBlockSection({ block, config }: { block: Block; config: InvitationConfig; index?: number }) {
  const date = numericDate(config.date);
  const names = `${config.partner1} & ${config.partner2}`;

  switch (block.type) {
    case "hero": {
      const size = nameSize(config.partner1, config.partner2);
      const nameStyle: CSSProperties = { ...heading, fontSize: `${size}cqw`, lineHeight: 1.04, letterSpacing: "0.04em", textTransform: "uppercase" };
      return (
        <TicketBlock type="hero" pad="9cqw 6cqw 8cqw">
          <Ticket>
            <p style={{ ...caps(3, 0.34), padding: "8cqw 5cqw 1cqw" }}>{block.label || (config.kind ? "Reisticket" : "Huwelijksticket")}</p>
            <Perforation />
            <div className="relative" style={{ padding: "2cqw 8cqw 3cqw" }}>
              <p aria-hidden="true" className="absolute flex items-center" style={{ ...caps(2.4, 0.4), left: "2.6cqw", top: "18cqw", writingMode: "vertical-rl", transform: "rotate(180deg)", opacity: 0.7 }}>
                Vertrek
              </p>
              <Globe className="mx-auto" style={{ width: "46cqw", color: INK }} />
              {block.eyebrow && <p style={{ ...caps(2.7, 0.3), marginTop: "3cqw", opacity: 0.75 }}>{block.eyebrow}</p>}
              <InvTitle aria-label={names} className="[overflow-wrap:anywhere]" style={{ marginTop: "4cqw" }}>
                <span className="block" style={nameStyle}>
                  {config.partner1}
                </span>
                <span className="block" style={{ ...script, fontSize: "12cqw", lineHeight: 1.05 }}>
                  en
                </span>
                <span className="block" style={nameStyle}>
                  {config.partner2}
                </span>
              </InvTitle>
              <div style={{ marginTop: "6cqw" }}>
                <Fields
                  rows={[
                    [["Datum", date || "Volgt"], ["Tijd", config.time ? `${config.time} uur` : "Volgt"]],
                    [["Bestemming", config.city || "Volgt"], ["Klasse", block.detail || "Eerste klas"]],
                  ]}
                />
              </div>
              <Stamp waves top={stampNames(config.partner1, config.partner2)} bottom={date} className="mx-auto" style={{ width: "54cqw", marginTop: "5cqw", color: mix(INK, 80), rotate: "-5deg" }} />
            </div>
            <Perforation />
            <p style={{ ...caps(2.8, 0.34), padding: "1cqw 5cqw 8cqw" }}>{block.tagline || (config.kind ? "Bewaar dit ticket" : "Instappen voor de liefde")}</p>
          </Ticket>
        </TicketBlock>
      );
    }

    case "countdown":
      return (
        <Night type="countdown" pad="9cqw 8cqw 13cqw">
          <Title title={block.title} eyebrow={block.eyebrow} />
          <div style={{ marginTop: "8cqw" }}>
            <Calendar date={config.date} />
          </div>
          <Countdown date={config.date} time={config.time} />
        </Night>
      );

    case "story":
      return (
        <Night type="story" pad="9cqw 8cqw 6cqw">
          <Title title={block.title} eyebrow={block.eyebrow} />
          <Text>{rich(block.text)}</Text>
          <div className="relative overflow-hidden" style={{ aspectRatio: "6 / 5", borderRadius: "4cqw", background: mix(CREAM, 12), marginTop: "8cqw" }}>
            {block.photo ? (
              <StoryImg src={block.photo} />
            ) : (
              <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
                <Plane style={{ width: "16cqw", color: mix(CREAM, 55), rotate: "45deg" }} />
              </span>
            )}
          </div>
          <FlightPath style={{ width: "100%", marginTop: "3cqw", color: mix(CREAM, 85) }} />
        </Night>
      );

    case "image":
      return (
        <TicketBlock type={blockKey(block)}>
          <Ticket style={{ padding: "8cqw 6cqw" }}>
            <BlockImage block={block} />
          </Ticket>
        </TicketBlock>
      );

    case "text":
      return (
        <Night type={blockKey(block)} pad="7cqw 6cqw">
          <div style={{ border: `0.3cqw solid ${mix(CREAM, 55)}`, borderRadius: "4cqw", padding: "9cqw 5cqw" }}>
            <Plane className="mx-auto" style={{ width: "7cqw", rotate: "90deg" }} />
            {block.title && (
              <div style={{ marginTop: "5cqw" }}>
                <Title title={block.title} size={7.2} />
              </div>
            )}
            {block.text && <Text>{rich(block.text)}</Text>}
            <TextCta block={block}>{(cta) => <Button href={cta.href}>{cta.label}</Button>}</TextCta>
          </div>
        </Night>
      );

    case "program":
      return (
        <Night type="program" pad="10cqw 8cqw 6cqw">
          <FlightPath style={{ position: "absolute", right: "-6cqw", top: "1cqw", width: "38cqw", color: mix(CREAM, 70) }} />
          <div style={{ marginTop: "6cqw" }}>
            <Title title={block.title} eyebrow={block.eyebrow} />
          </div>
          <ol className="text-left" style={{ marginTop: "9cqw" }}>
            {block.items.map((item, i) => (
              <li key={i} className="relative grid items-start" style={{ gridTemplateColumns: "1fr auto", columnGap: "4cqw", paddingLeft: "9cqw", paddingBottom: "7cqw" }}>
                {i < block.items.length - 1 && <span aria-hidden="true" className="absolute" style={{ left: "2.05cqw", top: "4.6cqw", bottom: "-1.4cqw", width: "0.3cqw", background: mix(CREAM, 60) }} />}
                <span aria-hidden="true" className="absolute rounded-full" style={{ left: 0, top: "1.2cqw", width: "4.4cqw", height: "4.4cqw", border: `0.45cqw solid ${CREAM}` }} />
                <span>
                  <span className="block [overflow-wrap:anywhere]" style={{ ...body, fontSize: "4.4cqw", lineHeight: 1.45 }}>
                    {item.title}
                  </span>
                  {item.subtitle && (
                    <span className="block" style={{ ...body, fontSize: "3.4cqw", lineHeight: 1.5, opacity: 0.7, marginTop: "0.8cqw" }}>
                      {item.subtitle}
                    </span>
                  )}
                </span>
                <span className="tabular-nums" style={{ ...heading, fontSize: "6.4cqw", lineHeight: 1.1 }}>
                  {item.time}
                </span>
              </li>
            ))}
          </ol>
        </Night>
      );

    case "location":
      return (
        <TicketBlock type="location">
          <Ticket style={{ paddingTop: "8cqw" }}>
            <Stamp top={config.city || "Bestemming"} bottom={date} className="absolute z-[2]" style={{ right: "3cqw", top: "4cqw", width: "19cqw", color: mix(INK, 55), rotate: "12deg" }} />
            <div style={{ padding: "13cqw 7cqw 4cqw" }}>
              <Title title={block.title} eyebrow={block.eyebrow} size={7.6} />
              <LocationPhoto block={block} style={{ marginTop: "5cqw" }} />
              <p className="mx-auto whitespace-pre-line" style={{ ...caps(3.3, 0.1), lineHeight: 1.9, marginTop: "5cqw" }}>
                {block.address}
              </p>
              <div style={{ marginTop: "7cqw" }}>
                <Button solid href={mapsHref(block.mapsUrl, block.title, config.city)}>
                  {block.routeLabel || "Bekijk route"}
                </Button>
              </div>
            </div>
            <Perforation />
            <div style={{ padding: "2cqw 7cqw 9cqw" }}>
              <Fields rows={[[["Bestemming", config.city || "Volgt"], ["Datum", date || "Volgt"]]]} />
              <Barcode seed={`${names}${config.date}`} style={{ width: "100%", height: "11cqw", marginTop: "5cqw" }} />
            </div>
          </Ticket>
        </TicketBlock>
      );

    case "dresscode":
      return (
        <section data-block="dresscode" className="relative overflow-hidden text-center" style={{ background: col("surface"), color: INK, ...CONTAINER }}>
          <div style={{ padding: "13cqw 8cqw 9cqw" }}>
            <Title title={block.title} eyebrow={block.eyebrow} size={7.8} />
            <Text>{rich(block.text)}</Text>
            {block.colors.length > 0 && (
              <div className="flex flex-wrap justify-center" style={{ gap: "3.4cqw", marginTop: "8cqw" }}>
                {block.colors.map((c, i) => (
                  <span key={i} className="block rounded-full" style={{ width: "11.5cqw", height: "11.5cqw", background: c, border: `0.25cqw solid ${mix(INK, 25)}` }} />
                ))}
              </div>
            )}
            <FlightPath flip style={{ width: "100%", marginTop: "6cqw", color: mix(INK, 60) }} />
          </div>
        </section>
      );

    case "rsvp":
      return (
        <TicketBlock type="rsvp">
          <Ticket>
            <p style={{ ...caps(3, 0.34), padding: "8cqw 5cqw 1cqw" }}>Instapkaart</p>
            <Perforation />
            <div style={{ padding: "4cqw 7cqw 5cqw" }}>
              <Title title={block.title} eyebrow={block.eyebrow} size={9.4} />
              <Text>{rich(block.text)}</Text>
              <div style={{ marginTop: "8cqw" }}>
                <Button solid wide>
                  {block.buttonLabel}
                </Button>
              </div>
            </div>
            <Perforation />
            <div style={{ padding: "2cqw 9cqw 9cqw" }}>
              <Barcode seed={names} style={{ width: "100%", height: "10cqw" }} />
            </div>
          </Ticket>
        </TicketBlock>
      );

    case "footer":
      return (
        <section data-block="footer" className="relative overflow-hidden text-center" style={{ background: NIGHT, color: CREAM, ...CONTAINER }}>
          <div style={{ padding: "14cqw 8cqw 28cqw" }}>
            <FlightPath style={{ width: "100%", color: mix(CREAM, 80) }} />
            <p style={{ ...script, fontSize: "15cqw", lineHeight: 1.1, marginTop: "10cqw" }}>{block.closing || (config.kind === "after_wedding" ? "Liefs" : "Tot dan")}</p>
            <p className="uppercase" style={{ ...heading, fontSize: "6.4cqw", letterSpacing: "0.1em", marginTop: "6cqw" }}>
              {names}
            </p>
            <Heart className="mx-auto" style={{ width: "4.6cqw", marginTop: "5cqw", color: CREAM }} />
            {block.contactEmail && <p style={{ ...body, fontSize: "3.6cqw", marginTop: "7cqw", opacity: 0.85 }}>{block.contactLabel || "Vragen? Mail naar"} {block.contactEmail}</p>}
            {(date || config.city) && <p style={{ ...caps(2.6, 0.24), marginTop: "5cqw", opacity: 0.7 }}>{[date, config.city].filter(Boolean).join("  ·  ")}</p>}
          </div>
        </section>
      );
  }
}
