import type { Metadata } from "next";
import { FlowHeader } from "@/components/flow-header";
import { ThemeThumb } from "@/components/invitation/theme-thumb";
import { Sparkle } from "@/components/icons";
import { normalizeConfig } from "@/lib/invitation/defaults";
import { getThemes, pickTheme } from "@/lib/invitation/themes";
import { ensureVariants } from "@/lib/invitation/variants";
import { createClient, getUser } from "@/lib/supabase/server";
import { createInvitation } from "../actions";
import { Configurator } from "../configurator";

export const metadata: Metadata = { title: "Trouwuitnodiging — Proost Mee" };

export default async function InvitationPage({ searchParams }: { searchParams: Promise<{ v?: string; tab?: string }> }) {
  const { v, tab } = await searchParams;
  const initialTab = tab === "animatie" || tab === "details" || tab === "blokken" || tab === "rsvp" ? tab : "thema";
  const [supabase, user] = await Promise.all([createClient(), getUser()]);
  const [{ variants, rows }, { themes, source, reason }] = await Promise.all([ensureVariants(supabase, user!.id), getThemes()]);
  const invitation = rows.find((r) => r.id === v) ?? rows.find((r) => r.id === variants[0]?.id) ?? rows[0] ?? null;

  if (!invitation) {
    return (
      <div data-themes-source={source} data-themes-reason={reason}>
        <FlowHeader title="Trouwuitnodiging maken" backHref="/uitnodiging" backLabel="Overzicht" />
        <section className="mx-auto w-full max-w-[90rem] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <p className="eyebrow flex items-center gap-2 text-clay">
            Stap 1 <Sparkle width={9} height={9} />
          </p>
          <h2 className="mt-3 font-serif text-4xl leading-tight font-medium">Kies een thema</h2>
          <p className="mt-2 max-w-xl text-[0.95rem] leading-relaxed text-muted">
            Dit is de basis van jullie uitnodiging. Je kunt het thema later altijd wisselen en alle
            teksten, kleuren en blokken blijven staan.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {themes.map((t) => (
              <form key={t.slug} action={createInvitation} className="card p-3 transition hover:border-clay/50">
                <input type="hidden" name="theme" value={t.slug} />
                <button type="submit" className="block w-full text-left">
                  <ThemeThumb theme={t} />
                  <span className="mt-3 block px-1 font-serif text-2xl font-medium">{t.title}</span>
                  {t.description && <span className="block px-1 pb-1 text-sm text-muted">{t.description}</span>}
                </button>
                <div className="mt-2 flex items-center gap-2 px-1 pb-1" role="group" aria-label={`Kleuren voor ${t.title}`}>
                  <span className="mr-1 text-xs text-muted">Kies met kleur</span>
                  {t.palettes.map((p) => (
                    <button
                      key={p.slug}
                      type="submit"
                      name="palette"
                      value={p.slug}
                      title={p.title}
                      aria-label={`${t.title} in ${p.title}`}
                      className="grid size-8 place-items-center rounded-full border border-line transition hover:border-clay/60"
                    >
                      <span className="relative block size-5 overflow-hidden rounded-full" style={{ background: p.colors.background }}>
                        <span className="absolute inset-y-0 left-0 w-1/2" style={{ background: p.colors.accent }} />
                        <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: p.colors.buttonBackground }} />
                      </span>
                    </button>
                  ))}
                </div>
              </form>
            ))}
          </div>
        </section>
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
