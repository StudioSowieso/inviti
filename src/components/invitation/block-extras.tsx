import type { ReactNode } from "react";
import { textCta } from "@/lib/invitation/format";
import type { ImageBlock, TextBlock } from "@/lib/invitation/types";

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
