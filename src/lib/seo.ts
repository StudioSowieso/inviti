import type { Metadata } from "next";

/** Afbeelding die verschijnt als iemand een link deelt (WhatsApp, Facebook, LinkedIn enz.). 1200 × 630. */
export const SHARE_IMAGE = {
  url: "/images/delen.png",
  width: 1200,
  height: 630,
  alt: "Proost Mee: jullie dag, mooi geregeld. Digitale trouwkaart met RSVP",
};

/** Voor persoonlijke gastlinks: neutraal, zonder reclametekst en zonder namen. */
export const INVITE_SHARE_IMAGE = {
  url: "/images/delen-uitnodiging.png",
  width: 1200,
  height: 630,
  alt: "Je bent uitgenodigd",
};

export const SAVE_THE_DATE_SHARE_IMAGE = { url: "/images/delen-save-the-date.png", width: 1200, height: 630, alt: "Save the date" };
export const AFTER_WEDDING_SHARE_IMAGE = { url: "/images/delen-after-wedding.png", width: 1200, height: 630, alt: "Een bericht voor jou" };

export function sharing(image: typeof SHARE_IMAGE, url?: string): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    // Titel en beschrijving neemt Next.js over van de pagina zelf.
    openGraph: { type: "website", locale: "nl_NL", siteName: "Proost Mee", url, images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

/** Metadata voor een openbare pagina: titel, beschrijving, canonical en deelgegevens. */
export function publicPageMetadata({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  return { title, description, alternates: { canonical: path }, ...sharing(SHARE_IMAGE, path) };
}
