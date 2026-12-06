import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { CheckIcon, LockIcon, Sparkle } from "@/components/icons";
import { firstName, greeting, coupleInitials } from "@/lib/format";
import { EXTRA_PAGES } from "@/lib/invitation/extras";
import type { ExtraKind } from "@/lib/invitation/types";
import { createClient, getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Uitnodiging maken — Proost Mee" };

const EXTRAS: { kind: ExtraKind; eyebrow: string; text: string }[] = [
  {
    kind: "save_the_date",
    eyebrow: "Eerder in het traject",
    text: "Stuur een vooraankondiging zodat iedereen jullie trouwdatum alvast weet.",
  },
  {
    kind: "after_wedding",
    eyebrow: "Na de bruiloft",
    text: "Bedank jullie gasten en kijk samen terug op de grote dag.",
  },
];

export default async function InvitationHubPage({ searchParams }: { searchParams: Promise<{ v?: string; tab?: string }> }) {
  // Oude links naar de editor (bijvoorbeeld uit een bladwijzer) blijven werken.
  const { v, tab } = await searchParams;
  if (v || tab) redirect(`/uitnodiging/trouwuitnodiging?${new URLSearchParams({ ...(v && { v }), ...(tab && { tab }) })}`);

  const [supabase, user] = await Promise.all([createClient(), getUser()]);
  const [{ data: profile }, { data: main }, { data: extraRows }] = await Promise.all([
    supabase.from("profiles").select("full_name, partner_name").eq("id", user!.id).maybeSingle(),
    supabase.from("invitations").select("id").limit(1).maybeSingle(),
    supabase.from("extra_invitations").select("kind"),
  ]);

  const name = profile?.full_name ?? user?.user_metadata?.full_name ?? "";
  const hasMain = !!main;
  const made = new Set((extraRows ?? []).map((r) => r.kind as string));

  return (
    <div className="space-y-7">
      <PageHeader
        greetingText={`${greeting()}, ${firstName(name)}`}
        title="Uitnodiging maken"
        initials={coupleInitials(name, profile?.partner_name)}
      />
      {/* Op mobiel en tablet is er geen zijmenu; zonder deze link kom je niet terug. */}
      <Link href="/dashboard" className="inline-block text-sm text-muted underline-offset-4 hover:text-ink hover:underline lg:hidden">
        ← Terug naar dashboard
      </Link>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Hoofdoptie: de trouwuitnodiging is de basis voor de andere twee */}
        <Link
          href="/uitnodiging/trouwuitnodiging"
          className="group flex min-h-64 min-w-0 flex-col justify-between rounded-3xl bg-forest p-7 text-paper shadow-[0_30px_80px_-40px_rgb(0_0_0/0.55)] transition hover:brightness-110 sm:col-span-2 sm:min-h-72 sm:p-10"
        >
          <div>
            <p className="eyebrow flex items-center gap-2 text-paper/70">
              De uitnodiging <Sparkle width={9} height={9} />
            </p>
            <h2 className="mt-4 font-serif text-[1.9rem] leading-none font-medium min-[380px]:text-4xl sm:text-6xl">Trouwuitnodiging</h2>
            <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-paper/80">
              Kies een thema, vul jullie gegevens in en stel de uitnodiging samen met blokken en RSVP.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-paper px-6 py-3 text-sm font-semibold text-forest transition group-hover:translate-x-0.5">
              {hasMain ? "Aanpassen →" : "Beginnen →"}
            </span>
            {hasMain && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-paper/15 px-4 py-2 text-sm">
                <CheckIcon width={14} height={14} /> Gemaakt
              </span>
            )}
          </div>
        </Link>

        {EXTRAS.map((x) => {
          const { title, path } = EXTRA_PAGES[x.kind];
          const body = (
            <>
              <p className="eyebrow text-clay">{x.eyebrow}</p>
              <h2 className="mt-3 font-serif text-2xl font-medium">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{x.text}</p>
            </>
          );
          return hasMain ? (
            <Link key={x.kind} href={path} className="card group flex flex-col items-start p-6 transition hover:bg-sage/40">
              {body}
              <span className="mt-auto flex w-full items-center justify-between gap-3 pt-5">
                <span className="text-sm font-medium text-forest">{made.has(x.kind) ? "Aanpassen →" : "Maken →"}</span>
                {made.has(x.kind) && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1 text-xs font-medium text-forest">
                    <CheckIcon width={12} height={12} /> Gemaakt
                  </span>
                )}
              </span>
            </Link>
          ) : (
            <div key={x.kind} aria-disabled="true" className="card flex flex-col items-start border-dashed p-6">
              <div className="opacity-60">{body}</div>
              <p className="mt-auto flex items-center gap-2 pt-5 text-sm font-medium text-muted">
                <LockIcon width={16} height={16} className="shrink-0" /> Maak eerst jullie trouwuitnodiging
              </p>
            </div>
          );
        })}
      </div>

      <p className="max-w-2xl text-sm leading-relaxed text-muted">
        De Save the Date en de After Wedding krijgen hetzelfde thema en dezelfde gegevens als jullie trouwuitnodiging.
        Jullie kiezen alleen welke blokken erop staan.
      </p>
    </div>
  );
}
