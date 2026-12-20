import { UpgradeTrigger } from "@/components/trial-banner";
import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  GiftIcon,
  PenIcon,
  SendIcon,
  Sparkle,
  UsersIcon,
  XIcon,
} from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { firstName, greeting, coupleInitials, formatResponded } from "@/lib/format";
import { getHasPaid } from "@/lib/billing";
import { createClient, getUser } from "@/lib/supabase/server";
import { syncSystemTodos } from "@/lib/system-todos";
import { normalizeConfig } from "@/lib/invitation/defaults";
import { applyPalette } from "@/lib/invitation/palettes";
import { getThemes, pickTheme } from "@/lib/invitation/themes";
import { InvitationPreview, type PreviewVariant } from "./invitation-preview";
import { DashCard } from "./dash-card";
import { DeleteInvitation } from "./delete-invitation";
import { GroupFilter } from "./group-filter";
import { TodoItem } from "./todo-item";

export const metadata: Metadata = { title: "Dashboard — Proost Mee" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ betaald?: string; groep?: string }> }) {
  const [supabase, user, hasPaid, sp] = await Promise.all([createClient(), getUser(), getHasPaid(), searchParams]);

  await syncSystemTodos(supabase, user!.id);

  const [{ data: profile }, { data: guests }, { data: todos }, { data: invs }, { data: groups }, { themes }] = await Promise.all([
    supabase.from("profiles").select("full_name, partner_name").eq("id", user!.id).maybeSingle(),
    supabase
      .from("guests")
      .select("id, group_id, first_name, last_name, plus_one_name, dietary, rsvp_status, rsvp_response, rsvp_responded_at, rsvp_plus_one"),
    supabase
      .from("todos")
      .select("id, title, due_date, done")
      .order("done", { ascending: true })
      .order("due_date", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: true }),
    supabase.from("invitations").select("id, group_id, theme_slug, config").order("created_at", { ascending: true }),
    supabase.from("guest_groups").select("id, name"),
    getThemes(),
  ]);

  // Voorbeeld van de uitnodiging(en): elk concept dat is aangemaakt of opgeslagen, met de naam van zijn groep.
  const previews: PreviewVariant[] = (invs ?? []).map((inv, i) => {
    const config = normalizeConfig(inv.config);
    const theme = applyPalette(pickTheme(themes, inv.theme_slug), config.palette);
    const name = (groups ?? []).find((g) => g.id === inv.group_id)?.name ?? `Uitnodiging ${i + 1}`;
    return { id: inv.id as string, name, config, theme };
  });

  const name = profile?.full_name ?? user?.user_metadata?.full_name ?? "";
  const list = guests ?? [];
  // Verwachte personen over alle gasten, voor de regel bij "Laatste reacties".
  const allYes = list.filter((g) => g.rsvp_status === "attending").length;
  const allExtra = list.filter((g) => g.rsvp_status === "attending" && g.rsvp_plus_one && g.plus_one_name).length;

  // Het RSVP-overzicht kan worden beperkt tot één groep (of tot gasten zonder groep).
  const groupList = groups ?? [];
  const filter = sp.groep === "geen" || groupList.some((g) => g.id === sp.groep) ? (sp.groep as string) : "";
  const scoped = filter === "" ? list : list.filter((g) => (filter === "geen" ? !g.group_id : g.group_id === filter));
  const total = scoped.length;
  const yes = scoped.filter((g) => g.rsvp_status === "attending").length;
  const no = scoped.filter((g) => g.rsvp_status === "declined").length;
  const pending = total - yes - no;
  // Introducées die zich via het formulier hebben aangemeld, bij gasten die komen.
  const extra = scoped.filter((g) => g.rsvp_status === "attending" && g.rsvp_plus_one && g.plus_one_name).length;
  const replies = list
    .filter((g) => g.rsvp_response && g.rsvp_responded_at)
    .sort((a, b) => Date.parse(b.rsvp_responded_at as string) - Date.parse(a.rsvp_responded_at as string))
    .slice(0, 5);

  const todoList = todos ?? [];
  const todoTotal = todoList.length;
  const doneCount = todoList.filter((t) => t.done).length;
  const openCount = todoTotal - doneCount;
  const todoPct = todoTotal ? Math.round((doneCount / todoTotal) * 100) : 0;

  const stats = [
    {
      label: "Ja",
      value: yes + extra,
      ringValue: yes,
      hint: extra > 0 ? `personen komen, incl. ${extra} introducée${extra === 1 ? "" : "s"}` : "gasten komen",
      icon: CheckIcon, tone: "bg-forest text-paper", ring: "stroke-forest", dot: "bg-forest" },
    { label: "Nog niet", value: pending, hint: "wachten nog", icon: ClockIcon, tone: "bg-clay text-paper", ring: "stroke-clay", dot: "bg-clay" },
    { label: "Nee", value: no, hint: "komen niet", icon: XIcon, tone: "bg-ink/45 text-paper", ring: "stroke-ink/45", dot: "bg-ink/45" },
  ];

  const quick = [
    {
      title: "Maak jullie bruiloftsuitnodiging",
      text: "Creëer helemaal naar jullie smaak",
      icon: PenIcon,
      href: "/uitnodiging",
    },
    {
      title: "Gastenlijst beheren",
      text: "Voeg gasten toe en maak groepen",
      icon: UsersIcon,
      href: "/gasten",
    },
    {
      title: "Uitnodigingen versturen",
      text: "Stuur via mail, link of WhatsApp",
      icon: SendIcon,
      href: hasPaid ? "/versturen" : undefined,
      lockedLabel: "Na aankoop",
    },
    {
      title: "Wensenlijst",
      text: "Zet jullie cadeauwensen op een rij",
      icon: GiftIcon,
      href: "/wensenlijst",
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        greetingText={`${greeting()}, ${firstName(name)}`}
        title="Welkom terug"
        initials={coupleInitials(name, profile?.partner_name)}
      />

      {sp.betaald && hasPaid && (
        <p role="status" className="rounded-2xl bg-sage px-5 py-4 text-sm text-forest">
          Bedankt! Jullie betaling is gelukt. Jullie kunnen nu jullie uitnodigingen versturen.
        </p>
      )}

      {/* Twee kolommen die los van elkaar doorlopen: onder een korter blok schuift het volgende blok omhoog,
          zonder gaten. Op kleinere schermen vallen de kolommen weg (contents) en bepaalt order de volgorde. */}
      <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_1fr] 2xl:grid-cols-[1.6fr_1fr] 2xl:gap-12">
        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-8 2xl:gap-12">
            {/* RSVP-overzicht */}
            <section className="relative order-1 overflow-hidden rounded-[1.5rem] bg-sage p-5 text-ink shadow-[0_18px_40px_-26px_rgb(90_65_54/0.45)] sm:p-6 xl:p-8">
              <div className="relative mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 sm:mb-6">
                <h2 className="font-serif text-2xl font-medium">RSVP-overzicht</h2>
                {groupList.length > 0 && <GroupFilter groups={groupList as { id: string; name: string }[]} value={filter} />}
              </div>
              <div className="relative grid gap-5 sm:grid-cols-[minmax(0,17rem)_1fr] sm:gap-8">
                {/* Ringen zoals in het ontwerp: brede bogen die links en rechts buiten beeld lopen.
                    Bovenste ring Ja, middelste Nog niet, onderste Nee; elk toont zijn aandeel van alle gasten. */}
                <div className="relative flex min-h-[15rem] flex-col justify-center overflow-hidden rounded-[1.25rem] bg-paper py-6 text-center shadow-[0_10px_30px_-20px_rgb(90_65_54/0.5)]">
                  <p className="font-serif text-[2.6rem] leading-none">{total}</p>
                  <p className="mt-1.5 px-4 text-xs text-muted">
                    {filter === "" ? "Totaal uitgenodigde gasten" : filter === "geen" ? "Gasten zonder groep" : `Gasten in ${groupList.find((g) => g.id === filter)?.name}`}
                  </p>
                  <svg viewBox="0 0 240 118" role="img" aria-label={`${yes + extra} ja, ${pending} nog niet, ${no} nee, van ${total} gasten`} className="mt-3 block w-full">
                    {stats.map(({ label, value, ringValue, ring }, i) => {
                      const R = 260 - i * 24;
                      const cy = 280;
                      const A = 40; // halve boog in graden
                      const rad = (deg: number) => (deg * Math.PI) / 180;
                      const x1 = 120 - R * Math.sin(rad(A));
                      const x2 = 120 + R * Math.sin(rad(A));
                      const y = cy - R * Math.cos(rad(A));
                      const d = `M ${x1} ${y} A ${R} ${R} 0 0 1 ${x2} ${y}`;
                      const visible = Math.asin(120 / R) * (180 / Math.PI); // deel van de boog dat in beeld is
                      const hidden = (A - visible) / (2 * A);
                      const share = total ? (ringValue ?? value) / total : 0;
                      const len = hidden + share * 0.9 * ((visible * 2) / (2 * A)); // 0.9: einde blijft net in beeld
                      return (
                        <g key={label} fill="none" strokeWidth="12" strokeLinecap="round">
                          <path d={d} className="stroke-line" />
                          {share > 0 && (
                            <path
                              d={d}
                              pathLength={100}
                              strokeDasharray="100"
                              className={`${ring} ring-in`}
                              style={{ strokeDashoffset: 100 - len * 100, animationDelay: `${i * 120}ms` }}
                            />
                          )}
                        </g>
                      );
                    })}
                  </svg>
                  <ul className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 px-3 text-xs">
                    {stats.map(({ label, value, dot }) => (
                      <li key={label} className="flex items-center gap-1.5">
                        <span className={`size-2.5 rounded-full ${dot}`} />
                        <span className="text-ink/75">{label}</span>
                        <span className="text-sm font-semibold">{value}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-center">
                <ul className="grid grid-cols-3 gap-3 sm:mt-0 sm:grid-cols-1 sm:gap-5">
                  {stats.map(({ label, value, hint, icon: Icon, tone }) => (
                    <li key={label} className="sm:flex sm:items-center sm:gap-4">
                      <p className="grid h-16 w-full place-items-center rounded-2xl bg-paper font-serif text-[2.2rem] leading-none sm:order-2 sm:ml-auto sm:w-20">{value}</p>
                      <div className="mt-2 sm:mt-0">
                        <div className="flex items-center gap-2">
                          <span className={`grid size-6 place-items-center rounded-full ${tone}`}>
                            <Icon width={13} height={13} />
                          </span>
                          <span className="text-sm font-medium">{label}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-ink/70 sm:pl-8">{hint}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                </div>
              </div>
            </section>

            {/* Snel starten */}
            <DashCard title="Snel starten" id="snel-starten" className="order-3">
              <ul className="divide-y divide-line">
                {quick.map(({ title, text, icon: Icon, href, lockedLabel }) => {
                  const inner = (
                    <>
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sage/60 text-forest">
                        <Icon />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{title}</span>
                        <span className="block text-sm text-muted">{text}</span>
                      </span>
                      {href ? (
                        <ChevronRightIcon className="text-muted" />
                      ) : (
                        <span className="eyebrow shrink-0 rounded-full bg-cream px-2.5 py-1 text-[0.55rem] text-muted">
                          {lockedLabel ?? "Binnenkort"}
                        </span>
                      )}
                    </>
                  );
                  return (
                    <li key={title}>
                      {href ? (
                        <Link
                          href={href}
                          className="flex items-center gap-4 px-5 py-4 transition hover:bg-sage/30 sm:px-6"
                        >
                          {inner}
                        </Link>
                      ) : (
                        <UpgradeTrigger className="flex w-full cursor-pointer items-center gap-4 px-5 py-4 text-left transition hover:bg-sage/30 sm:px-6">
                          {inner}
                        </UpgradeTrigger>
                      )}
                    </li>
                  );
                })}
              </ul>
            </DashCard>

            {/* Voorbeeld van de uitnodiging */}
            {previews.length > 0 && (
              <DashCard
                title="Jullie uitnodiging"
                id="jullie-uitnodiging"
                className="order-5"
                bodyClassName="p-5 sm:p-6"
                aside={<DeleteInvitation count={previews.length} />}
              >
                <InvitationPreview variants={previews} />
              </DashCard>
            )}
        </div>

        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-8 2xl:gap-12">
            {/* Reacties die gasten zelf via hun uitnodiging hebben gestuurd */}
            <DashCard
              title="Laatste reacties"
              id="reacties"
              className="order-2"
              bodyClassName="px-5 pt-4 pb-2 sm:px-6"
              aside={
                <Link href="/gasten" className="text-sm font-medium text-forest underline-offset-4 hover:underline">
                  Gastenlijst
                </Link>
              }
            >
              {allYes > 0 && (
                <p className="text-sm text-muted">
                  Verwacht: {allYes + allExtra} {allYes + allExtra === 1 ? "persoon" : "personen"}
                  {allExtra > 0 ? ` (waarvan ${allExtra} introducée${allExtra === 1 ? "" : "s"})` : ""}
                </p>
              )}
              {replies.length === 0 ? (
                <p className="pb-3 text-sm leading-relaxed text-muted">
                  Nog geen reacties. Zodra een gast via de uitnodiging reageert, zien jullie het hier.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {replies.map((g) => {
                    const coming = g.rsvp_response === "attending";
                    return (
                      <li key={g.id} className="flex items-start justify-between gap-3 py-3">
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{`${g.first_name} ${g.last_name ?? ""}`.trim()}</span>
                          <span className="block text-xs text-muted">{formatResponded(g.rsvp_responded_at as string)}</span>
                          {coming && g.plus_one_name && g.rsvp_plus_one !== null && (
                            <span className="block text-xs text-muted">
                              {g.plus_one_name} {g.rsvp_plus_one ? "komt mee" : "komt niet mee"}
                            </span>
                          )}
                          {coming && g.dietary && <span className="block text-xs break-words text-muted">Dieetwens: {g.dietary}</span>}
                        </span>
                        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${coming ? "bg-sage text-forest" : "bg-blush text-clay"}`}>
                          {coming ? "Aangemeld" : "Afgemeld"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </DashCard>

          {/* To Do: een echt lijstje, zelfde opzet als de andere blokken */}
          <section className="order-4 overflow-hidden rounded-[1.5rem] border border-line bg-paper shadow-[0_10px_40px_-24px_rgb(31_36_32/0.35)]">
            <div className="border-b border-line bg-cream/70 px-5 pt-5 pb-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-serif text-2xl font-medium">To Do</h2>
                <span className="rounded-full bg-forest px-3 py-1 text-xs font-medium text-paper">
                  {openCount} open
                </span>
              </div>
              <div
                className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"
                role="progressbar"
                aria-valuenow={todoPct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-full rounded-full bg-forest" style={{ width: `${todoPct}%` }} />
              </div>
              <p className="mt-2 text-xs text-muted">
                {doneCount} van {todoTotal} afgevinkt
              </p>
            </div>

            {todos && todos.length > 0 ? (
              <ul>
                {todos.slice(0, 8).map((t) => (
                  <TodoItem key={t.id} id={t.id} title={t.title} dueDate={t.due_date} done={t.done} />
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center px-6 py-10 text-center">
                <Sparkle className="text-clay" />
                <p className="mt-3 font-serif text-xl">Alles is afgevinkt</p>
                <p className="mt-1 text-sm text-muted">Geniet even van het moment.</p>
              </div>
            )}

            <Link
              href="/todo"
              className="flex items-center justify-between border-t border-line bg-cream/70 px-5 py-3 text-sm font-medium text-forest transition hover:bg-sage/50"
            >
              Hele lijst bekijken{todoTotal > 8 ? ` (${todoTotal - 8} meer)` : ""}
              <ChevronRightIcon width={16} height={16} />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
