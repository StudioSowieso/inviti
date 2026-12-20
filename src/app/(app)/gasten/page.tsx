import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRightIcon, PlusIcon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { firstName, greeting, coupleInitials, formatResponded, type RsvpStatus } from "@/lib/format";
import { normalizeRsvpQuestions, DIETARY_ID } from "@/lib/rsvp-questions";
import { pruneEmptyGroups } from "@/lib/prune-groups";
import { createClient, getUser } from "@/lib/supabase/server";
import { GuestList, type Guest, type GroupInfo, type AnswerColumn } from "./guest-list";

export const metadata: Metadata = { title: "Gastenlijst — Proost Mee" };

/** Antwoorden uit de database: { vraag-id: { q: vraag, a: antwoord } }. */
function cleanAnswers(raw: unknown): Record<string, { q: string; a: string }> {
  const out: Record<string, { q: string; a: string }> = {};
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return out;
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    const rec = v as { q?: unknown; a?: unknown } | null;
    if (rec && typeof rec.a === "string" && rec.a.trim()) out[id] = { q: typeof rec.q === "string" && rec.q ? rec.q : id, a: rec.a };
  }
  return out;
}

export default async function GuestsPage({
  searchParams,
}: {
  searchParams: Promise<{ toegevoegd?: string; bewerkt?: string; geimporteerd?: string; bijgewerkt?: string; overgeslagen?: string }>;
}) {
  const { toegevoegd, bewerkt, geimporteerd, bijgewerkt, overgeslagen } = await searchParams;
  const [supabase, user] = await Promise.all([createClient(), getUser()]);

  await pruneEmptyGroups(supabase);

  const [{ data: groupRows }, { data: invGroups }] = await Promise.all([
    supabase.from("guest_groups").select("id, name").order("name"),
    supabase.from("invitations").select("group_id").not("group_id", "is", null),
  ]);

  const [{ data: profile }, { data: rows }, { data: invConfigs }] = await Promise.all([
    supabase.from("profiles").select("full_name, partner_name").eq("id", user!.id).maybeSingle(),
    supabase
      .from("guests")
      .select(
        "id, first_name, last_name, email, phone, plus_one_name, dietary, rsvp_status, rsvp_response, rsvp_responded_at, rsvp_plus_one, rsvp_answers, created_at, guest_groups(name)",
      )
      .order("created_at", { ascending: false }),
    supabase.from("invitations").select("config").order("created_at"),
  ]);

  const name = profile?.full_name ?? user?.user_metadata?.full_name ?? "";

  const guests: Guest[] = (rows ?? []).map((r) => {
    const group = r.guest_groups as unknown as { name: string } | { name: string }[] | null;
    const groupName = Array.isArray(group) ? (group[0]?.name ?? null) : (group?.name ?? null);
    return {
      id: r.id as string,
      firstName: r.first_name as string,
      lastName: (r.last_name as string | null) ?? "",
      email: r.email as string | null,
      phone: r.phone as string | null,
      plusOne: r.plus_one_name as string | null,
      dietary: r.dietary as string | null,
      status: r.rsvp_status as RsvpStatus,
      response: (r.rsvp_response as "attending" | "declined" | null) ?? null,
      respondedAt: r.rsvp_responded_at ? formatResponded(r.rsvp_responded_at as string) : null,
      plusOneComing: r.rsvp_response ? ((r.rsvp_plus_one as boolean | null) ?? null) : null,
      group: groupName,
      answers: cleanAnswers(r.rsvp_answers),
    };
  });

  // Kolommen: de vragen die het bruidspaar nu stelt (per groep verschillend, hier samengevoegd), plus oudere vragen
  // waar gasten nog een antwoord op hebben, zodat er niets uit de lijst of export verdwijnt.
  const columns: AnswerColumn[] = [];
  for (const inv of invConfigs ?? []) {
    const cfg = inv.config as { rsvpQuestions?: unknown } | null;
    for (const q of normalizeRsvpQuestions(cfg?.rsvpQuestions)) {
      if (q.id === DIETARY_ID || columns.some((c) => c.id === q.id)) continue;
      columns.push({ id: q.id, label: q.label, type: q.type, options: q.options ?? [] });
    }
  }
  for (const g of guests) {
    for (const [id, a] of Object.entries(g.answers)) {
      const known = columns.find((c) => c.id === id);
      if (!known) columns.push({ id, label: a.q, type: "text", options: [] });
      else if (known.type === "choice" && !known.options.includes(a.a)) known.options = [...known.options, a.a];
    }
  }

  const withInvitation = new Set((invGroups ?? []).map((i) => i.group_id as string));
  const groups: GroupInfo[] = (groupRows ?? []).map((g) => ({
    id: g.id as string,
    name: g.name as string,
    count: guests.filter((x) => x.group === g.name).length,
    hasInvitation: withInvitation.has(g.id as string),
  }));

  return (
    <div className="space-y-7">
      <PageHeader
        greetingText={`${greeting()}, ${firstName(name)}`}
        title="Gastenlijst beheren"
        initials={coupleInitials(name, profile?.partner_name)}
      />

      <Link
        href="/gasten/nieuw"
        className="flex items-center gap-4 rounded-[1.25rem] bg-sage/70 p-4 transition hover:bg-sage"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-paper text-forest shadow-sm">
          <PlusIcon />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-medium">Gast toevoegen</span>
          <span className="block text-sm text-muted">Voeg een nieuwe gast toe aan de lijst</span>
        </span>
        <ChevronRightIcon className="text-muted" />
      </Link>

      {geimporteerd && (
        <p className="rounded-xl bg-paper px-4 py-3 text-sm text-forest ring-1 ring-sage">
          {Number(geimporteerd) || 0} {Number(geimporteerd) === 1 ? "gast" : "gasten"} geïmporteerd
          {Number(bijgewerkt) > 0 && `, ${Number(bijgewerkt)} bijgewerkt`}
          {Number(overgeslagen) > 0 && `, ${Number(overgeslagen)} overgeslagen omdat ze al in jullie lijst staan of dubbel waren`}.
        </p>
      )}

      {bewerkt && (
        <p className="rounded-xl bg-paper px-4 py-3 text-sm text-forest ring-1 ring-sage">
          Wijzigingen opgeslagen.
        </p>
      )}

      {toegevoegd && (
        <p className="rounded-xl bg-paper px-4 py-3 text-sm text-forest ring-1 ring-sage">
          Gast toegevoegd aan jullie lijst.
        </p>
      )}

      <GuestList guests={guests} groups={groups} columns={columns} />
    </div>
  );
}
