import type { ReactNode } from "react";
import { textCta } from "@/lib/invitation/format";
import type { CSSProperties } from "react";
import type { ImageBlock, LocationBlock, TextBlock } from "@/lib/invitation/types";

/** Voorbeeldfoto van de locatie zolang er geen eigen foto is gekozen. */
export const LOCATION_PLACEHOLDER = "/images/locatie-placeholder.jpg";

/**
 * De knop onder een tekstblok. Elk thema geeft zijn eigen knopstijl mee; zonder geldige link staat er niets.
 */
export function TextCta({ block, children }: { block: TextBlock; children: (cta: { href: string; label: string }) => ReactNode }) {
  const cta = textCta(block);
  return cta ? <div className="mt-6 text-center break-words">{children(cta)}</div> : null;
}

/**
 * De inhoud van een afbeeldingsblok: de hele foto (niet bijgesneden) met eventueel een bijschrift.
 * Zonder foto staat er een leeg kader; dat is alleen in de editor te zien (zie InvitationView).
 * Het bijschrift neemt de tekstkleur van het omringende vlak over.
 */
export function BlockImage({ block, mono = false }: { block: ImageBlock; mono?: boolean }) {
  return (
    <figure className="relative">
      {block.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={block.photo}
          alt={block.caption}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full"
          style={{ borderRadius: "min(var(--inv-radius), 0.75rem)", ...(mono ? { filter: "grayscale(1) contrast(1.06)" } : {}) }}
        />
      ) : (
        <div className="grid aspect-[4/3] w-full place-items-center border border-dashed border-current text-[0.65rem] opacity-60">
          Nog geen foto gekozen
        </div>
      )}
      {block.caption && (
        <figcaption className="mt-3 text-center text-[0.65rem] leading-relaxed whitespace-pre-line opacity-85" style={{ fontFamily: "var(--inv-body)" }}>
          {block.caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * De foto van de locatie. Zonder eigen foto staat er een voorbeeldfoto. Elk thema bepaalt zelf de marge
 * (className of style) en kan kiezen voor een rechthoek of een boog; `mono` maakt de foto zwart-wit.
 */
export function LocationPhoto({
  block,
  shape = "rect",
  mono = false,
  className = "",
  style,
}: {
  block: LocationBlock;
  shape?: "rect" | "arch";
  mono?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const arch = shape === "arch";
  return (
    <div
      className={`relative mx-auto overflow-hidden ${arch ? "w-[72%]" : "w-full"} ${className}`}
      style={{ aspectRatio: arch ? "4 / 5" : "4 / 3", borderRadius: arch ? "999px 999px 0 0" : "min(var(--inv-radius), 0.75rem)", ...style }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={block.photo || LOCATION_PLACEHOLDER}
        alt={block.title}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        style={mono ? { filter: "grayscale(1) contrast(1.06)" } : undefined}
      />
    </div>
  );
}
