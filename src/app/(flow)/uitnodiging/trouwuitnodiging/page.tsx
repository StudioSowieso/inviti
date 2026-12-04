import type { Metadata } from "next";
import { normalizeConfig } from "@/lib/invitation/defaults";
import { validPalette } from "@/lib/invitation/palettes";
import { groupThemes } from "@/lib/invitation/theme-categories";
import { getThemes, pickTheme } from "@/lib/invitation/themes";
import { ensureVariants } from "@/lib/invitation/variants";
import { createClient, getUser } from "@/lib/supabase/server";
import { Configurator } from "../configurator";

export const metadata: Metadata = { title: "Trouwuitnodiging — Proost Mee" };

export default async function InvitationPage({ searchParams }: { searchParams: Promise<{ v?: string; tab?: string }> }) {
  const { v, tab } = await searchParams;
  const initialTab = tab === "animatie" || tab === "details" || tab === "blokken" || tab === "rsvp" ? tab : "thema";
  const [supabase, user] = await Promise.all([createClient(), getUser()]);
  const [{ variants, rows }, { themes, source, reason }] = await Promise.all([ensureVariants(supabase, user!.id), getThemes()]);
  const invitation = rows.find((r) => r.id === v) ?? rows.find((r) => r.id === variants[0]?.id) ?? rows[0] ?? null;

  // Nog geen uitnodiging: meteen de editor bij stap 1, met het eerste thema alvast gekozen.
  // Er wordt pas iets opgeslagen bij "Opslaan" of bij het doorgaan naar een volgende stap.
  if (!invitation) {
    const { data: profile } = await supabase.from("profiles").select("full_name, partner_name, wedding_date").eq("id", user!.id).maybeSingle();
    const first = groupThemes(themes)[0]?.themes[0] ?? themes[0];
    const config = normalizeConfig(
      {},
      {
        partner1: (profile?.full_name as string | null)?.split(" ")[0] ?? undefined,
        partner2: (profile?.partner_name as string | null)?.split(" ")[0] ?? undefined,
        date: (profile?.wedding_date as string | null) ?? undefined,
      },
    );
    config.palette = validPalette(first, config.palette);
    return (
      <div data-themes-source={source} data-themes-reason={reason}>
        <Configurator key="new" invitationId="" variants={[]} themes={themes} initialThemeSlug={first.slug} initialConfig={config} isNew />
      </div>
    );
  }

  const theme = pickTheme(themes, invitation.theme_slug);
  return (
    <div data-themes-source={source} data-themes-reason={reason}>
      <Configurator
        key={invitation.id}
        invitationId={invitation.id}
        initialTab={initialTab}
        variants={variants}
        themes={themes}
        initialThemeSlug={theme.slug}
        initialConfig={normalizeConfig(invitation.config)}
      />
    </div>
  );
}
