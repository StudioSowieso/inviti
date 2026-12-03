import { headers } from "next/headers";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Sparkle } from "@/components/icons";
import { getWithdrawalWaived, requirePaid } from "@/lib/billing";
import { firstName, greeting, coupleInitials } from "@/lib/format";
import { normalizeConfig } from "@/lib/invitation/defaults";
import { EXTRA_PAGES } from "@/lib/invitation/extras";
import { SEND_COPY } from "@/lib/invitation/send";
import type { ExtraKind } from "@/lib/invitation/types";
import { createClient, getUser } from "@/lib/supabase/server";
import { SendView, type SendGroup, type SendGuest } from "./send-view";

const COLUMNS: Record<ExtraKind, { token: string; sent: string }> = {
  save_the_date: { token: "std_token", sent: "std_sent" },
  after_wedding: { token: "after_token", sent: "after_sent" },
};

const RSVP_LABEL: Record<string, string> = { attending: "Aanwezig", declined: "Afgemeld" };

/** Versturen van een Save the Date of After Wedding: zelfde scherm als de uitnodiging, met eigen links en vinkjes. */
export async function ExtraSendPage({ kind }: { kind: ExtraKind }) {
  await requirePaid();
  const [supabase, user, h, waived] = await Promise.all([createClient(), getUser(), headers(), getWithdrawalWaived()]);

  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const col = COLUMNS[kind];

  const [{ data: profile }, { data: main }, { data: extra, error: extraError }, guestResult, groupResult] = await Promise.all([
    supabase.from("profiles").select("full_name, partner_name").eq("id", user!.id).maybeSingle(),
    supabase.from("invitations").select("config").order("created_at", { ascending: true }).limit(1).maybeSingle(),
    supabase.from("extra_invitations").select("invite_message").eq("kind", kind).maybeSingle(),
    supabase
      .from("guests")
      .select(`id, first_name, last_name, email, phone, plus_one_name, rsvp_status, ${col.token}, ${col.sent}, guest_groups(name)`)
      .order("first_name", { ascending: true }),
    supabase.from("guest_groups").select(`id, name, ${col.token}`).order("name", { ascending: true }),
  ]);
  // Bij een leesfout niet doen alsof er niets is gemaakt of dat de gastenlijst leeg is.
  if (extraError || guestResult.error || groupResult.error) throw new Error("De verzendpagina kon niet worden geladen.");

  const name = profile?.full_name ?? user?.user_metadata?.full_name ?? "";
  const config = main ? normalizeConfig(main.config) : null;
  const title = EXTRA_PAGES[kind].title;

  const guests: SendGuest[] = ((guestResult.data ?? []) as unknown as Record<string, unknown>[]).map((r) => {
    const group = r.guest_groups as { name: string } | { name: string }[] | null;
    return {
      id: r.id as string,
      firstName: r.first_name as string,
      lastName: (r.last_name as string | null) ?? "",
      email: r.email as string | null,
      phone: r.phone as string | null,
      plusOne: ((r.plus_one_name as string | null) ?? "").trim(),
      sent: !!r[col.sent],
      token: r[col.token] as string,
      group: Array.isArray(group) ? (group[0]?.name ?? null) : (group?.name ?? null),
      // Na de bruiloft helpt het antwoord van de gast bij de keuze wie je wat stuurt.
      rsvp: kind === "after_wedding" ? (RSVP_LABEL[r.rsvp_status as string] ?? "Geen reactie") : undefined,
    };
  });

  const groups: SendGroup[] = ((groupResult.data ?? []) as unknown as Record<string, unknown>[]).map((g) => ({
    id: g.id as string,
    name: g.name as string,
    token: g[col.token] as string,
    members: guests.filter((x) => x.group === g.name).map((x) => `${x.firstName} ${x.lastName}`.trim()),
  }));

  return (
    <div className="space-y-7">
      <PageHeader greetingText={`${greeting()}, ${firstName(name)}`} title={`${title} versturen`} initials={coupleInitials(name, profile?.partner_name)} />
      <Link href="/versturen" className="inline-block text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
        ← Terug naar versturen
      </Link>
      {main && extra ? (
        <>
          <p className="text-sm text-muted">
            Gasten krijgen een eigen link naar jullie {title}. Wijzigen jullie de pagina later, dan zien ze de nieuwste versie.{" "}
            <Link href={EXTRA_PAGES[kind].path} className="font-medium text-forest underline underline-offset-4">
              {title} aanpassen
            </Link>
          </p>
          <SendView
            kind={kind}
            origin={`${proto}://${host}`}
            guests={guests}
            groups={groups}
            hasInvitation
            waived={waived}
            savedMessage={(extra.invite_message as string | null) ?? null}
            couple={config ? { partner1: config.partner1, partner2: config.partner2, date: config.date } : null}
          />
        </>
      ) : (
        // Zonder opgeslagen pagina zouden de links niets tonen, dus we geven ze nog niet.
        <div className="card flex flex-col items-center px-6 py-12 text-center">
          <Sparkle className="text-clay" />
          <p className="mt-3 font-serif text-2xl">{main ? `Maak eerst jullie ${SEND_COPY[kind].name}` : "Maak eerst jullie trouwuitnodiging"}</p>
          <p className="mt-1 max-w-sm text-sm text-muted">
            {main
              ? "Maak de pagina en klik op Opslaan. Daarna kunnen jullie hem hier naar jullie gasten sturen."
              : `De ${title} neemt het thema en de gegevens uit jullie trouwuitnodiging over.`}
          </p>
          <Link href={main ? EXTRA_PAGES[kind].path : "/uitnodiging/trouwuitnodiging"} className="btn-primary mt-5 w-auto! px-6">
            {main ? `${title} maken` : "Trouwuitnodiging maken"}
          </Link>
        </div>
      )}
    </div>
  );
}
