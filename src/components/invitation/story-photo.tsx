import type { CSSProperties } from "react";
import { parsePhoto } from "@/lib/invitation/photo-crop";

/**
 * Een foto die het (relatief gepositioneerde) kader vult en de bijsnijd-instelling van de gebruiker volgt:
 * het gekozen punt blijft in beeld en met zoom wordt er rond dat punt ingezoomd.
 * `defaultPosition` geldt als er niets is ingesteld (thema's kiezen zelf een passende standaard).
 */
export function CropImg({
  src,
  alt = "",
  className = "",
  style,
  defaultPosition = "50% 50%",
}: {
  src: string;
  alt?: string;
  className?: string;
  style?: CSSProperties;
  defaultPosition?: string;
}) {
  const { url, crop } = parsePhoto(src);
  const custom = crop.x !== 50 || crop.y !== 50 || crop.zoom !== 1;
  const position = custom ? `${crop.x}% ${crop.y}%` : defaultPosition;
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`absolute inset-0 h-full w-full object-cover ${className}`}
        style={{
          objectPosition: position,
          ...(crop.zoom > 1 ? { transform: `scale(${crop.zoom})`, transformOrigin: position } : {}),
          ...style,
        }}
      />
    </div>
  );
}

/** De geüploade foto van "Ons verhaal": vult het (relatief gepositioneerde) kader waarin hij staat. */
export function StoryImg({ src, className = "" }: { src: string; className?: string }) {
  return <CropImg src={src} className={className} />;
}
