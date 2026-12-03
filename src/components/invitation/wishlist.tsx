"use client";

import type { CSSProperties, ReactNode } from "react";
import { InvHeading } from "./inv-title";
import { InvitationView } from "./invitation-view";
import { Ticket } from "./reis";
import type { InvitationConfig, InvitationTheme, ThemeColors, ThemeStyle } from "@/lib/invitation/types";
import { formatPrice, type WishItem } from "@/lib/wishlist";

const col = (key: keyof ThemeColors) => `var(--inv-${key})`;
const mix = (key: keyof ThemeColors, pct: number) => `color-mix(in srgb, ${col(key)} ${pct}%, transparent)`;

/**
 * Hoe de cadeaukaarten er per themastijl uitzien. De kaarten gebruiken altijd de kleuren, lettertypes en
 * knopvorm van het thema; dit bepaalt de vorm en de typografie die bij de stijl horen.
 */
type Skin = {
  /** Vlak achter de kaarten; "none" laat het behang (strepen) van het thema doorlopen. */
  backdrop: keyof ThemeColors | "none";
  card: CSSProperties;
  /** Lettertype en vorm van de naam van het cadeau. */
  name: CSSProperties;
  /** Hoe de foto is uitgesneden. */
  photo?: CSSProperties;
  button: "solid" | "outline";
};

const heading: CSSProperties = { fontFamily: "var(--inv-heading)", fontSize: "7.6cqw", lineHeight: 1.15 };
const caps = (size: number, spacing = 0.06): CSSProperties => ({ ...heading, fontSize: `${size}cqw`, letterSpacing: `${spacing}em`, textTransform: "uppercase" });
const script: CSSProperties = { fontFamily: "var(--inv-script)", fontSize: "10cqw", lineHeight: 1.1 };
const ARCH: CSSProperties = { borderRadius: "40cqw 40cqw 1.5cqw 1.5cqw", aspectRatio: "4 / 5" };
const thin = (pct = 100) => `0.3cqw solid ${mix("accent", pct)}`;

const SKINS: Record<ThemeStyle, Skin> = {
  classic: { backdrop: "surfaceAlt", card: {}, name: heading, button: "outline" },
  nature: { backdrop: "surfaceAlt", card: { borderRadius: "2cqw", boxShadow: "0 3cqw 6cqw -4cqw rgb(60 55 40 / 0.4)" }, name: heading, button: "solid" },
  leaf: { backdrop: "background", card: { border: `0.3cqw solid ${col("line")}`, borderRadius: "40cqw 40cqw 2cqw 2cqw" }, name: heading, photo: ARCH, button: "solid" },
  modern: { backdrop: "background", card: { borderRadius: "6cqw" }, name: { ...heading, fontSize: "8.6cqw" }, photo: { borderRadius: "4cqw" }, button: "solid" },
  sweet: { backdrop: "none", card: { border: `1.4cqw solid ${col("surfaceAlt")}`, outline: `2cqw solid ${col("surface")}`, borderRadius: "36cqw 36cqw 3cqw 3cqw" }, name: heading, photo: ARCH, button: "solid" },
  lemon: { backdrop: "none", card: { borderBlock: `3cqw solid ${col("buttonBackground")}`, boxShadow: "0 3cqw 6cqw -4cqw rgb(45 60 90 / 0.45)" }, name: caps(5.6, 0.1), button: "solid" },
  flowers: { backdrop: "background", card: { border: `0.3cqw solid ${col("line")}` }, name: caps(5.2, 0.14), button: "outline" },
  sunset: { backdrop: "background", card: { borderRadius: "7cqw", boxShadow: "0 3cqw 7cqw -4cqw rgb(60 20 10 / 0.45)" }, name: heading, photo: { borderRadius: "5cqw" }, button: "solid" },
  bourgondisch: { backdrop: "none", card: { border: `0.6cqw solid ${col("accent")}`, borderRadius: "5cqw 3cqw 6cqw 3cqw / 3cqw 6cqw 3cqw 5cqw" }, name: heading, button: "solid" },
  burgundy: { backdrop: "background", card: { border: `0.5cqw solid ${col("text")}` }, name: caps(8, 0.02), button: "solid" },
  landgoed: { backdrop: "background", card: { borderRadius: "40cqw 40cqw 3cqw 3cqw" }, name: heading, photo: ARCH, button: "solid" },
  lago: { backdrop: "background", card: { border: thin(), outline: thin(60), outlineOffset: "1.4cqw" }, name: caps(6.6), button: "outline" },
  illustrated: { backdrop: "background", card: { border: `0.7cqw solid ${col("text")}`, borderRadius: "4cqw" }, name: { ...heading, fontSize: "8.4cqw", textTransform: "lowercase" }, button: "solid" },
  groots: { backdrop: "background", card: { borderTop: `0.3cqw solid ${col("text")}` }, name: script, button: "outline" },
  klaproos: { backdrop: "background", card: { border: thin() }, name: caps(6, 0.04), button: "outline" },
  winter: { backdrop: "background", card: { border: thin(70) }, name: caps(5.2, 0.14), button: "outline" },
  reis: { backdrop: "footerBackground", card: {}, name: caps(6.4), button: "solid" },
  terra: { backdrop: "surface", card: {}, name: caps(6.4, 0.04), photo: ARCH, button: "solid" },
};

function Card({ item, skin, theme }: { item: WishItem; skin: Skin; theme: InvitationTheme }) {
  const solid = skin.button === "solid";
  const open = theme.style === "groots" || theme.style === "terra";
  const body: ReactNode = (
    <>
      {item.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="mx-auto block w-full object-contain"
          // Witte achtergrond: productfoto's zijn vaak op wit gefotografeerd en blijven zo in hun geheel zichtbaar.
          style={{ aspectRatio: "4 / 3", background: "#fff", borderRadius: "min(var(--inv-radius), 2cqw)", marginBottom: "5cqw", ...skin.photo }}
        />
      )}
      <InvHeading className="break-words" style={{ ...skin.name, marginTop: !item.imageUrl && skin.photo === ARCH ? "8cqw" : undefined }}>
        {item.name}
      </InvHeading>
      {item.priceCents !== null && (
        <p className="tabular-nums" style={{ fontSize: "4.4cqw", fontWeight: 600, marginTop: "2.4cqw" }}>
          {formatPrice(item.priceCents)}
        </p>
      )}
      {item.description && (
        <p className="mx-auto break-words whitespace-pre-line" style={{ fontSize: "3.7cqw", lineHeight: 1.75, color: col("muted"), marginTop: "3cqw" }}>
          {item.description}
        </p>
      )}
      {item.url && (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-block uppercase"
          style={{
            marginTop: "5cqw",
            padding: "3.2cqw 7cqw",
            fontSize: "3cqw",
            letterSpacing: "0.18em",
            borderRadius: "var(--inv-radius)",
            border: `0.3cqw solid ${solid ? col("buttonBackground") : col("text")}`,
            background: solid ? col("buttonBackground") : "transparent",
            color: solid ? col("buttonText") : col("text"),
          }}
        >
          Bekijk cadeau
        </a>
      )}
    </>
  );

  if (theme.style === "reis") {
    return (
      <li>
        <Ticket style={{ padding: "8cqw 6cqw" }}>{body}</Ticket>
      </li>
    );
  }
  return (
    <li
      className="text-center"
      style={{ background: open ? undefined : col("surface"), color: col("text"), padding: open ? "6cqw 1cqw 3cqw" : "6cqw 6cqw 8cqw", ...skin.card }}
    >
      {body}
    </li>
  );
}

function WishCards({ items, theme }: { items: WishItem[]; theme: InvitationTheme }) {
  const skin = SKINS[theme.style];
  const background = skin.backdrop === "none" ? undefined : col(skin.backdrop);
  return (
    <section data-block="wishes" className="relative" style={{ background, containerType: "inline-size" }}>
      {items.length ? (
        <ul className="flex flex-col" style={{ gap: "9cqw", padding: "10cqw 8cqw 14cqw" }}>
          {items.map((i) => (
            <Card key={i.id} item={i} skin={skin} theme={theme} />
          ))}
        </ul>
      ) : (
        <div style={{ padding: "10cqw 8cqw 14cqw" }}>
          <p className="text-center" style={{ background: col("surface"), color: col("muted"), padding: "8cqw 6cqw", fontSize: "3.8cqw" }}>
            Hier komen binnenkort de cadeauwensen te staan.
          </p>
        </div>
      )}
    </section>
  );
}

/** De wensenlijst zoals een gast die ziet, in het thema van de trouwuitnodiging. */
export function WishlistView({ config, theme, items, className }: { config: InvitationConfig; theme: InvitationTheme; items: WishItem[]; className?: string }) {
  return <InvitationView config={config} theme={theme} extra={<WishCards items={items} theme={theme} />} className={className} />;
}
