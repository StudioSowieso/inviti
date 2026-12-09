import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { InvitedGuest } from "@/components/invitation/address";
import { InvitationView } from "@/components/invitation/invitation-view";
import { normalizeConfig } from "@/lib/invitation/defaults";
import { buildGuestExtraConfig, isExtraKind } from "@/lib/invitation/extras";
import { applyPalette, validPalette } from "@/lib/invitation/palettes";
import { getThemes, pickTheme } from "@/lib/invitation/themes";
import type { ExtraKind, InvitationConfig } from "@/lib/invitation/types";
import { createClient } from "@/lib/supabase/server";
import { AFTER_WEDDING_SHARE_IMAGE, INVITE_SHARE_IMAGE, SAVE_THE_DATE_SHARE_IMAGE, sharing } from "@/lib/seo";
import { GuestInvitation } from "./guest-invitation";

const TOKEN = /^[a-z0-9]{16,64}$/;

type GuestPage = { themeSlug: string; kind: ExtraKind | null; config: InvitationConfig; guest: InvitedGuest | null };

/**
 * Elke soort pagina heeft eigen tokens. Eerst kijken we of het token bij de trouwuitnodiging hoort, daarna of het
 * bij een Save the Date of After Wedding hoort. De database bepaalt wat een bezoeker zonder account mag zien.
 */
const loadGuestPage = cache(async (token: string): Promise<GuestPage | null> => {
  if (!TOKEN.test(token)) return null;
  const supabase = await createClient();
  const { data } = await supabase.rpc("public_invitation", { p_token: token });
  const row = Array.isArray(data) ? data[0] : null;
  if (row) {
    // Alleen een persoonlijke link heeft een voornaam; dan komt die (met eventuele introducé) op de envelop.
    const firstName = (row.guest_first_name as string | null)?.trim();
    let guest: InvitedGuest | null = null;
    if (firstName) {
      const { data: plusOne } = await supabase.rpc("public_invitation_plus_one", { p_token: token });
      // Net als in het begeleidende bericht: van de introducé alleen de voornaam.
      guest = { firstName, plusOne: typeof plusOne === "string" ? plusOne.trim().split(/\s+/)[0] : "" };
    }
    return { themeSlug: row.theme_slug as string, kind: null, config: normalizeConfig(row.config), guest };
  }

  const { data: extraData } = await supabase.rpc("public_extra_invitation", { p_token: token });
  const extra = Array.isArray(extraData) ? extraData[0] : null;
  if (!extra || !isExtraKind(extra.kind)) return null;
  // Alleen een persoonlijke link heeft een voornaam; een groepslink geeft niets terug.
  const { data: guestRows } = await supabase.rpc("public_extra_guest", { p_token: token });
  const guestRow = Array.isArray(guestRows) ? guestRows[0] : null;
  const firstName = (guestRow?.first_name as string | null | undefined)?.trim();
  const guest: InvitedGuest | null = firstName
    ? { firstName, plusOne: typeof guestRow?.plus_one_name === "string" ? guestRow.plus_one_name.trim().split(/\s+/)[0] : "" }
    : null;
  return { themeSlug: extra.theme_slug as string, kind: extra.kind, config: buildGuestExtraConfig(extra.kind, extra.config), guest };
});

// Neutrale teksten zonder namen: dit is wat WhatsApp en andere apps als voorbeeld bij de link tonen.
const SHARE = {
  invitation: { title: "Je bent uitgenodigd", description: "Open je persoonlijke uitnodiging.", image: INVITE_SHARE_IMAGE },
  save_the_date: { title: "Save the date", description: "Zet de datum alvast in je agenda.", image: SAVE_THE_DATE_SHARE_IMAGE },
  after_wedding: { title: "Een bericht voor jou", description: "Open het bericht na onze bruiloft.", image: AFTER_WEDDING_SHARE_IMAGE },
};

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const page = await loadGuestPage((await params).token);
  const share = SHARE[page?.kind ?? "invitation"];
  return { title: share.title, description: share.description, ...sharing(share.image), robots: { index: false, follow: false } };
}

/** Publieke pagina voor gasten (trouwuitnodiging, Save the Date of After Wedding), via een persoonlijke link of groepslink. */
export default async function PublicInvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [page, { themes }] = await Promise.all([loadGuestPage(token), getThemes()]);
  if (!page) notFound();

  const { config } = page;
  const base = pickTheme(themes, page.themeSlug);
  const theme = applyPalette(base, validPalette(base, config.palette));

  return (
    // Op een telefoon vult de uitnodiging het scherm; op een breder scherm tonen we hem als telefoon.
    <div className="h-dvh sm:grid sm:place-items-center sm:bg-sage/40 sm:p-6">
      <div className="h-dvh overflow-hidden sm:h-[min(54rem,calc(100dvh-3rem))] sm:w-[26rem] sm:rounded-[2.25rem] sm:border-[7px] sm:border-ink/90 sm:shadow-[0_24px_60px_-24px_rgb(31_36_32/0.5)]">
        {page.kind ? (
          // Zonder RSVP: alleen de pagina, met (als dat is ingesteld) de envelop of doorkijk met de naam van de gast.
          <InvitationView config={config} theme={theme} guest={page.guest} className="h-full" />
        ) : (
          <GuestInvitation token={token} config={config} theme={theme} guest={page.guest} />
        )}
      </div>
    </div>
  );
}
