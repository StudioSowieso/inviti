import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { WishlistView } from "@/components/invitation/wishlist";
import { applyPalette, validPalette } from "@/lib/invitation/palettes";
import { getThemes, pickTheme } from "@/lib/invitation/themes";
import { INVITE_SHARE_IMAGE, sharing } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import { normalizeWishItems } from "@/lib/wishlist";
import { buildWishlistConfig } from "@/lib/wishlist-config";
import { claimWish, undoWish } from "./actions";

const TOKEN = /^[a-z0-9]{16,64}$/;

/** De database bepaalt wat een bezoeker zonder account mag zien (functie `public_wishlist`). */
const loadWishlist = cache(async (token: string) => {
  if (!TOKEN.test(token)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("public_wishlist", { p_token: token });
  if (error) throw new Error("De wensenlijst kon niet worden geladen.");
  const row = Array.isArray(data) ? data[0] : null;
  if (!row) return null;
  return {
    themeSlug: row.theme_slug as string,
    config: buildWishlistConfig(row.config, row.title as string, row.intro as string),
    items: normalizeWishItems(row.items),
  };
});

// Neutrale teksten zonder namen: dit is wat WhatsApp en andere apps als voorbeeld bij de link tonen.
export const metadata: Metadata = {
  title: "Onze wensenlijst",
  description: "Bekijk de wensenlijst voor de bruiloft.",
  ...sharing(INVITE_SHARE_IMAGE),
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function PublicWishlistPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [list, { themes }] = await Promise.all([loadWishlist(token), getThemes()]);
  if (!list) notFound();

  const base = pickTheme(themes, list.themeSlug);
  const theme = applyPalette(base, validPalette(base, list.config.palette));

  return (
    // Zelfde weergave als de uitnodiging: op een telefoon vult de pagina het scherm, breder tonen we hem als telefoon.
    <div className="h-dvh sm:grid sm:place-items-center sm:bg-sage/40 sm:p-6">
      <div className="h-dvh overflow-hidden sm:h-[min(54rem,calc(100dvh-3rem))] sm:w-[26rem] sm:rounded-[2.25rem] sm:border-[7px] sm:border-ink/90 sm:shadow-[0_24px_60px_-24px_rgb(31_36_32/0.5)]">
        <WishlistView
          config={list.config}
          theme={theme}
          items={list.items}
          actions={{ claim: claimWish.bind(null, token), undo: undoWish.bind(null, token) }}
          className="h-full"
        />
      </div>
    </div>
  );
}
