import { redirect } from "next/navigation";
import { buildExtraConfig } from "@/lib/invitation/extras";
import { getThemes, pickTheme } from "@/lib/invitation/themes";
import type { ExtraKind } from "@/lib/invitation/types";
import { createClient } from "@/lib/supabase/server";
import { Configurator } from "./configurator";

/** De editor voor een Save the Date of After Wedding. Kan pas als de trouwuitnodiging bestaat. */
export async function ExtraInvitationPage({ kind }: { kind: ExtraKind }) {
  const supabase = await createClient();
  const [{ data: main }, { data: extra, error }, { themes, source, reason }] = await Promise.all([
    supabase.from("invitations").select("theme_slug, config").order("created_at", { ascending: true }).limit(1).maybeSingle(),
    supabase.from("extra_invitations").select("config").eq("kind", kind).maybeSingle(),
    getThemes(),
  ]);
  if (!main) redirect("/uitnodiging");
  // Bij een leesfout niet de begininhoud tonen: opslaan zou dan het bestaande werk overschrijven.
  if (error) throw new Error("De pagina kon niet worden geladen.");

  const theme = pickTheme(themes, main.theme_slug as string);
  return (
    <div data-themes-source={source} data-themes-reason={reason}>
      <Configurator
        key={kind}
        invitationId=""
        variants={[]}
        themes={themes}
        initialThemeSlug={theme.slug}
        initialConfig={buildExtraConfig(kind, main.config, extra?.config ?? { animation: "envelope" })}
        isNew={!extra}
      />
    </div>
  );
}
