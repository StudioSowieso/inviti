"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, DownloadIcon, PenIcon, PlusIcon, SlidersIcon, Sparkle, TrashIcon, UploadIcon, XIcon } from "@/components/icons";
import { RSVP_LABEL, type RsvpStatus } from "@/lib/format";
import type { RsvpQuestionType } from "@/lib/rsvp-questions";
import { useRouter } from "next/navigation";
import { addGuestsToGroup, createGroup, deleteGroup, deleteGuest, renameGroup, setGuestStatus } from "../actions";

export type Guest = {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  plusOne: string | null;
  dietary: string | null;
  status: RsvpStatus;
  /** Wat de gast zelf via het RSVP-formulier heeft ingevuld (null = nog niet gereageerd). */
  response: "attending" | "declined" | null;
  respondedAt: string | null;
  /** Komt de genodigde (+1) mee volgens het formulier? null = onbekend. */
  plusOneComing: boolean | null;
  group: string | null;
  /** Antwoorden op de eigen RSVP-vragen: { vraag-id: { q: de vraag zoals gesteld, a: het antwoord } }. */
  answers: Record<string, { q: string; a: string }>;
};

/** Een eigen RSVP-vraag als kolom in de lijst, het filter en de export. */
export type AnswerColumn = { id: string; label: string; type: RsvpQuestionType; options: string[] };

export type GroupInfo = { id: string; name: string; count: number; hasInvitation: boolean };

function GroupManager({ groups, guests }: { groups: GroupInfo[]; guests: Guest[] }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();
  // Gasten kiezen voor een groep: de groep die openstaat, de gekozen gasten en het zoekveld.
  const [picking, setPicking] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [pickQuery, setPickQuery] = useState("");
  const pickingGroup = groups.find((g) => g.id === picking) ?? null;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function run(action: () => Promise<{ ok: true } | { ok: false; error: string }>) {
    startTransition(async () => {
      const res = await action();
      if (!res.ok) return setError(res.error);
      setError(null);
      setEditing(null);
      setConfirming(null);
      setAdding(false);
      setNewName("");
      setPicking(null);
      setPicked(new Set());
      router.refresh();
    });
  }

  return (
    <div ref={box} className="sm:relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
          open ? "border-forest/30 bg-sage/60" : "border-line bg-paper hover:bg-cream"
        }`}
      >
        Groepen beheren
        <ChevronDownIcon width={14} height={14} className={open ? "rotate-180" : ""} />
      </button>

      {open && (
        <div className="fixed inset-x-4 bottom-24 z-50 rounded-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:bottom-auto sm:z-20 sm:mt-2 sm:w-[21rem] border border-line bg-paper p-2 shadow-[0_20px_50px_-20px_rgb(31_36_32/0.35)]">
          {pickingGroup ? (
            <div>
              <div className="flex items-center gap-1 px-1 pb-2">
                <button
                  type="button"
                  aria-label="Terug naar de groepen"
                  onClick={() => {
                    setPicking(null);
                    setError(null);
                  }}
                  className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-ink"
                >
                  <ChevronLeftIcon width={16} height={16} />
                </button>
                <p className="min-w-0 truncate text-sm font-medium">Gasten toevoegen aan {pickingGroup.name}</p>
              </div>
              <input
                type="search"
                value={pickQuery}
                onChange={(e) => setPickQuery(e.target.value)}
                placeholder="Zoek op naam"
                aria-label="Zoek een gast"
                className="field mb-2 !py-1.5"
              />
              {guests.length === 0 ? (
                <p className="px-3 py-4 text-sm text-muted">Er zijn nog geen gasten.</p>
              ) : (
                <ul className="max-h-64 overflow-y-auto">
                  {[...guests]
                    .sort((a, b) => fullName(a).localeCompare(fullName(b), "nl"))
                    .filter((g) => fullName(g).toLowerCase().includes(pickQuery.trim().toLowerCase()))
                    .map((g) => {
                      const inGroup = g.group === pickingGroup.name;
                      const checked = inGroup || picked.has(g.id);
                      return (
                        <li key={g.id}>
                          <label
                            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${
                              inGroup ? "opacity-60" : "cursor-pointer hover:bg-cream/70"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={inGroup}
                              onChange={() =>
                                setPicked((p) => {
                                  const next = new Set(p);
                                  if (!next.delete(g.id)) next.add(g.id);
                                  return next;
                                })
                              }
                              className="size-4 shrink-0 accent-[var(--color-forest)]"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">{fullName(g)}</span>
                              <span className="block truncate text-xs text-muted">
                                {inGroup ? "Zit al in deze groep" : g.group ? `Nu in ${g.group}` : "Geen groep"}
                              </span>
                            </span>
                          </label>
                        </li>
                      );
                    })}
                </ul>
              )}
              <div className="mt-1 border-t border-line px-1 pt-2">
                <button
                  type="button"
                  disabled={busy || picked.size === 0}
                  onClick={() => run(() => addGuestsToGroup(pickingGroup.id, Array.from(picked)))}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  {picked.size === 0 ? "Kies gasten" : `${picked.size} ${picked.size === 1 ? "gast" : "gasten"} toevoegen`}
                </button>
              </div>
              {error && (
                <p role="alert" className="px-2 pt-2 pb-1 text-sm text-clay">
                  {error}
                </p>
              )}
            </div>
          ) : (
          <>
          {groups.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted">Er zijn nog geen groepen. Geef een gast een groep om er een aan te maken.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {groups.map((g) => (
                <li key={g.id} className="rounded-xl px-3 py-2.5 hover:bg-cream/70">
                  {editing === g.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        run(() => renameGroup(g.id, value));
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        autoFocus
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        maxLength={60}
                        aria-label={`Nieuwe naam voor ${g.name}`}
                        className="field min-w-0 flex-1 !py-1.5"
                      />
                      <button type="submit" disabled={busy || !value.trim()} className="text-sm font-medium text-forest underline-offset-4 hover:underline">
                        Opslaan
                      </button>
                      <button type="button" onClick={() => setEditing(null)} className="text-sm text-muted underline-offset-4 hover:underline">
                        Annuleren
                      </button>
                    </form>
                  ) : confirming === g.id ? (
                    <div className="text-sm">
                      <p>
                        &ldquo;{g.name}&rdquo; verwijderen?
                        {g.count > 0 && ` De ${g.count} ${g.count === 1 ? "gast blijft" : "gasten blijven"} staan, zonder groep.`}
                        {g.hasInvitation && " De uitnodiging voor deze groep wordt ook verwijderd."}
                      </p>
                      <div className="mt-2 flex gap-4">
                        <button type="button" disabled={busy} onClick={() => run(() => deleteGroup(g.id))} className="font-medium text-clay underline-offset-4 hover:underline">
                          Ja, verwijderen
                        </button>
                        <button type="button" onClick={() => setConfirming(null)} className="text-muted underline-offset-4 hover:underline">
                          Annuleren
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Gasten toevoegen aan ${g.name}`}
                        onClick={() => {
                          setPicking(g.id);
                          setPicked(new Set());
                          setPickQuery("");
                          setError(null);
                        }}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{g.name}</span>
                          <span className="block text-xs text-muted">
                            {g.count} {g.count === 1 ? "gast" : "gasten"}
                          </span>
                        </span>
                        <ChevronRightIcon width={15} height={15} className="shrink-0 text-muted" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Naam van ${g.name} wijzigen`}
                        onClick={() => {
                          setEditing(g.id);
                          setValue(g.name);
                          setError(null);
                        }}
                        className="grid size-8 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-ink"
                      >
                        <PenIcon width={15} height={15} />
                      </button>
                      <button
                        type="button"
                        aria-label={`${g.name} verwijderen`}
                        onClick={() => {
                          setConfirming(g.id);
                          setError(null);
                        }}
                        className="grid size-8 place-items-center rounded-full text-muted transition hover:bg-blush hover:text-clay"
                      >
                        <TrashIcon width={15} height={15} />
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-1 border-t border-line px-3 pt-2.5 pb-1.5">
            {adding ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  run(() => createGroup(newName));
                }}
                className="flex items-center gap-2"
              >
                <input
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  maxLength={60}
                  placeholder="Naam van de nieuwe groep"
                  aria-label="Naam van de nieuwe groep"
                  className="field min-w-0 flex-1 !py-1.5"
                />
                <button type="submit" disabled={busy || !newName.trim()} className="text-sm font-medium text-forest underline-offset-4 hover:underline">
                  Toevoegen
                </button>
                <button type="button" onClick={() => setAdding(false)} className="text-sm text-muted underline-offset-4 hover:underline">
                  Annuleren
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAdding(true);
                  setError(null);
                }}
                className="text-sm font-medium text-clay underline-offset-4 hover:underline"
              >
                + Nieuwe groep toevoegen
              </button>
            )}
          </div>
          {error && (
            <p role="alert" className="px-3 pt-1 pb-2 text-sm text-clay">
              {error}
            </p>
          )}
          </>
          )}
        </div>
      )}
    </div>
  );
}

const BADGE: Record<RsvpStatus, string> = {
  attending: "bg-sage text-forest",
  pending: "bg-cream text-muted",
  declined: "bg-blush text-clay",
};

const STATUSES: RsvpStatus[] = ["attending", "pending", "declined"];

function plusOneNote(g: Guest) {
  if (!g.plusOne || g.plusOneComing === null) return "";
  return g.plusOneComing ? "komt mee" : "komt niet mee";
}

function fullName(g: Guest) {
  return `${g.firstName} ${g.lastName}`.trim();
}

/** Zet een cel veilig in de CSV: tegen formules in Excel (=, +, -, @) en met aanhalingstekens. */
function csvCell(v: string | null) {
  let t = (v ?? "").replace(/\r?\n/g, " ");
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
  return `"${t.replace(/"/g, '""')}"`;
}

function exportCsv(guests: Guest[], columns: AnswerColumn[]) {
  const header = [
    "Voornaam",
    "Achternaam",
    "E-mailadres",
    "Telefoonnummer",
    "Introducée",
    "Groep",
    "Status",
    "Introducée volgens RSVP",
    "Gereageerd op",
    "Dieetwensen",
    ...columns.map((c) => c.label),
  ];
  const lines = guests.map((g) =>
    [
      g.firstName,
      g.lastName,
      g.email,
      g.phone,
      g.plusOne,
      g.group,
      RSVP_LABEL[g.status],
      plusOneNote(g),
      g.respondedAt,
      g.dietary,
      ...columns.map((c) => g.answers[c.id]?.a ?? ""),
    ]
      .map(csvCell)
      .join(";"),
  );
  const blob = new Blob(["\uFEFF" + [header.map(csvCell).join(";"), ...lines].join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "gastenlijst.csv";
  a.click();
  URL.revokeObjectURL(url);
}

const FILLED = "__filled";
const EMPTY = "__empty";

/** Schermbreedtes (gelijk aan Tailwind xl en 2xl) waarop de lijst twee of drie kolommen heeft. */
const WIDE = ["(min-width: 80rem)", "(min-width: 96rem)"];

function watchColumns(onChange: () => void) {
  const queries = WIDE.map((q) => window.matchMedia(q));
  queries.forEach((q) => q.addEventListener("change", onChange));
  return () => queries.forEach((q) => q.removeEventListener("change", onChange));
}

/** Het aantal kolommen in de lijst; 0 zolang dat nog niet bekend is (op de server). */
function useColumnCount() {
  return useSyncExternalStore(
    watchColumns,
    () => 1 + WIDE.filter((q) => window.matchMedia(q).matches).length,
    () => 0,
  );
}

const COLUMN_GRID = ["xl:grid-cols-2 2xl:grid-cols-3", "grid-cols-1", "grid-cols-2", "grid-cols-3"];

export function GuestList({ guests, groups: allGroups, columns }: { guests: Guest[]; groups: GroupInfo[]; columns: AnswerColumn[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [status, setStatus] = useState<RsvpStatus | "all">("all");
  const [groupSel, setGroupSel] = useState<string[]>([]); // leeg = alle groepen
  const [query, setQuery] = useState("");
  // Filters op dieetwensen en eigen vragen: "dietary" of een vraag-id → "all", ingevuld, niet ingevuld of een gekozen optie.
  const [answerFilters, setAnswerFilters] = useState<Record<string, string[]>>({}); // per vraag; leeg = alles
  const [pending, startTransition] = useTransition();
  const columnCount = useColumnCount();
  const router = useRouter();
  // Een nieuwe groep aanmaken vanuit het filter.
  const [addingGroup, setAddingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [groupError, setGroupError] = useState<string | null>(null);
  const [creating, startCreate] = useTransition();

  // Alle groepen, ook nieuwe groepen zonder gasten.
  const groups = useMemo(
    () => Array.from(new Set([...allGroups.map((g) => g.name), ...guests.map((g) => g.group).filter((g): g is string => !!g)])).sort(),
    [guests, allGroups],
  );

  function submitNewGroup() {
    const name = newGroupName.trim().replace(/\s+/g, " ").slice(0, 60);
    if (!name) return setGroupError("Geef de groep een naam.");
    startCreate(async () => {
      const res = await createGroup(name);
      if (!res.ok) return setGroupError(res.error);
      setGroupError(null);
      setAddingGroup(false);
      setNewGroupName("");
      setGroupSel((sel) => (sel.includes(name) ? sel : [...sel, name]));
      router.refresh();
    });
  }

  // Voldoet de gast aan de filters? Voor de RSVP-samenvatting bovenaan laten we het statusfilter buiten beschouwing,
  // zodat je bij een gekozen groep of zoekopdracht altijd de verdeling ja / nog niet / nee ziet.
  function matches(g: Guest, withStatus: boolean) {
    if (withStatus && status !== "all" && g.status !== status) return false;
    if (groupSel.length > 0 && !groupSel.includes(g.group ?? "")) return false;
    for (const [key, want] of Object.entries(answerFilters)) {
      if (want.length === 0) continue;
      const value = key === "dietary" ? (g.dietary ?? "") : (g.answers[key]?.a ?? "");
      // Meerdere gekozen antwoorden gelden als "of"; verschillende vragen samen als "en".
      const ok = want.some((w) => (w === FILLED ? !!value.trim() : w === EMPTY ? !value.trim() : value === w));
      if (!ok) return false;
    }
    if (query) {
      const q = query.toLowerCase();
      const hay = [fullName(g), g.plusOne, g.email].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  const filtered = guests.filter((g) => matches(g, true));

  const scoped = guests.filter((g) => matches(g, false));
  const summary = {
    attending: scoped.filter((g) => g.status === "attending").length,
    pending: scoped.filter((g) => g.status === "pending").length,
    declined: scoped.filter((g) => g.status === "declined").length,
    // Introducées die volgens het RSVP-formulier meekomen met een gast die komt.
    extra: scoped.filter((g) => g.status === "attending" && g.plusOne && g.plusOneComing === true).length,
  };

  const activeFilters =
    (status !== "all" ? 1 : 0) + (groupSel.length > 0 ? 1 : 0) + Object.values(answerFilters).filter((v) => v.length > 0).length;
  const filterColumns: AnswerColumn[] = [{ id: "dietary", label: "Dieetwensen", type: "longtext", options: [] }, ...columns];

  function renderGuest(g: Guest) {
    const open = openId === g.id;
    return (
      <li key={g.id} className="card overflow-hidden">
        <button
          type="button"
          onClick={() => setOpenId(open ? null : g.id)}
          aria-expanded={open}
          className="flex h-[4.75rem] w-full items-center gap-3 px-4 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{fullName(g)}</span>
            <span className="block truncate text-sm text-muted">
              {g.plusOne ? `+ ${g.plusOne}${plusOneNote(g) ? ` (${plusOneNote(g)})` : ""}` : "Zonder introducée"}
            </span>
          </span>
          <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${BADGE[g.status]}`}>
            {RSVP_LABEL[g.status]}
          </span>
          <ChevronDownIcon
            width={16}
            height={16}
            className={`shrink-0 text-muted transition ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div className="px-4 pb-4">
            <dl className="space-y-2.5 rounded-2xl bg-cream p-4 text-sm">
              {[
                ["Telefoonnummer", g.phone],
                ["E-mailadres", g.email],
                ["Groep", g.group],
                ["Dieetwensen", g.dietary],
                ...columns.map((c): [string, string | null] => [c.label, g.answers[c.id]?.a ?? null]),
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="shrink-0 text-muted">{label}</dt>
                  <dd className="min-w-0 text-right font-medium break-words">{value || "—"}</dd>
                </div>
              ))}
            </dl>

            {g.response && (
              <p className="mt-3 rounded-xl bg-cream px-3.5 py-2.5 text-xs leading-relaxed text-muted">
                <span className="font-medium text-ink">
                  Via RSVP-formulier: {g.response === "attending" ? "aangemeld" : "afgemeld"}
                </span>
                {g.respondedAt ? ` op ${g.respondedAt}` : ""}
                {plusOneNote(g) ? ` · ${g.plusOne} ${plusOneNote(g)}` : ""}
                {g.status !== g.response && (
                  <span className="text-clay"> · status is handmatig aangepast naar {RSVP_LABEL[g.status].toLowerCase()}</span>
                )}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs text-muted">RSVP:</span>
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={pending}
                  onClick={() => startTransition(() => setGuestStatus(g.id, s))}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    g.status === s ? BADGE[s] + " ring-1 ring-current/20" : "text-muted hover:bg-cream"
                  }`}
                >
                  {RSVP_LABEL[s]}
                </button>
              ))}
              <Link
                href={`/gasten/${g.id}/bewerken`}
                className="ml-auto flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-ink hover:bg-sage/60"
              >
                <PenIcon width={14} height={14} /> Bewerken
              </Link>
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  if (window.confirm(`${fullName(g)} verwijderen van de gastenlijst?`)) {
                    startTransition(() => deleteGuest(g.id));
                  }
                }}
                className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-clay hover:bg-blush/60"
              >
                <TrashIcon width={14} height={14} /> Verwijderen
              </button>
            </div>
          </div>
        )}
      </li>
    );
  }

  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h2 className="font-serif text-2xl font-medium">Gastenlijst</h2>
        <span className="text-sm text-muted">
          {filtered.length === guests.length
            ? `${guests.length} ${guests.length === 1 ? "gast" : "gasten"}`
            : `${filtered.length} van ${guests.length}`}
        </span>
      </div>

      <div role="group" className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3" aria-label="RSVP-status van de getoonde gasten">
        {(
          [
            { s: "attending", label: "Komen", value: summary.attending, icon: CheckIcon, dot: "bg-forest text-paper" },
            { s: "pending", label: "Nog niet", value: summary.pending, icon: ClockIcon, dot: "bg-clay text-paper" },
            { s: "declined", label: "Komen niet", value: summary.declined, icon: XIcon, dot: "bg-ink/45 text-paper" },
          ] as const
        ).map(({ s, label, value, icon: Icon, dot }) => {
          const active = status === s;
          return (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(active ? "all" : s)}
              aria-pressed={active}
              className={`rounded-2xl border bg-paper px-3 py-3 text-left shadow-[0_8px_20px_-16px_rgb(90_65_54/0.5)] transition sm:px-4 ${
                active ? "border-forest ring-2 ring-forest/25" : "border-line hover:border-forest/40"
              }`}
            >
              <span className="flex items-center gap-2">
                <span className={`grid size-6 shrink-0 place-items-center rounded-full ${dot}`}>
                  <Icon width={13} height={13} />
                </span>
                <span className="truncate text-sm font-medium">{label}</span>
              </span>
              <span className="mt-2 block font-serif text-3xl leading-none">{value}</span>
              {s === "attending" && summary.extra > 0 && (
                <span className="mt-1.5 block text-xs text-muted">
                  + {summary.extra} introducée{summary.extra === 1 ? "" : "s"}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap justify-start gap-2 sm:justify-end">
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
            showFilters || activeFilters ? "border-forest/30 bg-sage/60" : "border-line bg-paper hover:bg-cream"
          }`}
        >
          <SlidersIcon width={16} height={16} />
          Filters{activeFilters ? ` (${activeFilters})` : ""}
        </button>
        <Link
          href="/gasten/importeren"
          className="flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium transition hover:bg-cream"
        >
          <UploadIcon width={16} height={16} />
          Importeren
        </Link>
        <button
          type="button"
          onClick={() => exportCsv(filtered, columns)}
          disabled={filtered.length === 0}
          className="flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium transition hover:bg-cream disabled:opacity-50"
        >
          <DownloadIcon width={16} height={16} />
          Exporteren
        </button>
        <GroupManager groups={allGroups} guests={guests} />
      </div>

      {showFilters && (
        <div className="card mt-3 space-y-4 p-4">
          <input
            type="search"
            placeholder="Zoek op naam of e-mail"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="field"
          />
          <div>
            <p className="eyebrow mb-2 text-muted">Status</p>
            <div className="flex flex-wrap gap-2">
              {(["all", ...STATUSES] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                    status === s ? "bg-forest text-paper" : "bg-cream text-ink hover:bg-sage/60"
                  }`}
                >
                  {s === "all" ? "Alle" : RSVP_LABEL[s]}
                </button>
              ))}
            </div>
          </div>
          {filterColumns.map((col) => {
            const options =
              col.type === "yesno"
                ? [{ v: "Ja", l: "Ja" }, { v: "Nee", l: "Nee" }]
                : col.type === "choice"
                  ? col.options.map((o) => ({ v: o, l: o }))
                  : [];
            const choices = [...options, { v: FILLED, l: "Ingevuld" }, { v: EMPTY, l: "Niet ingevuld" }];
            const current = answerFilters[col.id] ?? [];
            return (
              <div key={col.id}>
                <p className="eyebrow mb-2 text-muted">{col.label}</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setAnswerFilters((f) => ({ ...f, [col.id]: [] }))}
                    className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                      current.length === 0 ? "bg-forest text-paper" : "bg-cream text-ink hover:bg-sage/60"
                    }`}
                  >
                    Alle
                  </button>
                  {choices.map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      aria-pressed={current.includes(o.v)}
                      onClick={() =>
                        setAnswerFilters((f) => {
                          const cur = f[col.id] ?? [];
                          return { ...f, [col.id]: cur.includes(o.v) ? cur.filter((x) => x !== o.v) : [...cur, o.v] };
                        })
                      }
                      className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                        current.includes(o.v) ? "bg-forest text-paper" : "bg-cream text-ink hover:bg-sage/60"
                      }`}
                    >
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          {(
            <div>
              <p className="eyebrow mb-2 text-muted">Groep (kies er één of meer)</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setGroupSel([])}
                  className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                    groupSel.length === 0 ? "bg-forest text-paper" : "bg-cream text-ink hover:bg-sage/60"
                  }`}
                >
                  Alle groepen
                </button>
                {groups.map((gr) => (
                  <button
                    key={gr}
                    type="button"
                    aria-pressed={groupSel.includes(gr)}
                    onClick={() => setGroupSel((sel) => (sel.includes(gr) ? sel.filter((x) => x !== gr) : [...sel, gr]))}
                    className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                      groupSel.includes(gr) ? "bg-forest text-paper" : "bg-cream text-ink hover:bg-sage/60"
                    }`}
                  >
                    {gr}
                  </button>
                ))}
                {addingGroup ? (
                  <form
                    className="flex items-center gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitNewGroup();
                    }}
                  >
                    <input
                      autoFocus
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          setAddingGroup(false);
                          setGroupError(null);
                        }
                      }}
                      maxLength={60}
                      placeholder="Naam van de groep"
                      aria-label="Naam van de nieuwe groep"
                      className="field w-44! rounded-full! px-4! py-1.5! text-sm!"
                    />
                    <button type="submit" disabled={creating} className="rounded-full bg-forest px-3.5 py-1.5 text-sm text-paper disabled:opacity-60">
                      {creating ? "Aanmaken…" : "Toevoegen"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddingGroup(false);
                        setGroupError(null);
                        setNewGroupName("");
                      }}
                      className="rounded-full px-2.5 py-1.5 text-sm text-muted hover:bg-cream"
                    >
                      Annuleren
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    aria-label="Nieuwe groep aanmaken"
                    title="Nieuwe groep aanmaken"
                    onClick={() => setAddingGroup(true)}
                    className="grid size-8 place-items-center rounded-full border border-dashed border-forest/40 text-forest transition hover:bg-sage/60"
                  >
                    <PlusIcon width={15} height={15} />
                  </button>
                )}
              </div>
              {groupError && <p role="alert" className="mt-2 text-sm text-clay">{groupError}</p>}
            </div>
          )}
        </div>
      )}

      {guests.length === 0 ? (
        <div className="card mt-4 flex flex-col items-center px-6 py-12 text-center">
          <Sparkle className="text-clay" />
          <p className="mt-3 font-serif text-2xl">Nog geen gasten</p>
          <p className="mt-1 max-w-xs text-sm text-muted">
            Begin met de mensen die jullie zeker willen uitnodigen. Groepen maken jullie onderweg aan.
          </p>
          <Link href="/gasten/nieuw" className="btn-primary mt-6 w-auto px-6">
            Eerste gast toevoegen
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <p className="card mt-4 p-6 text-center text-sm text-muted">Geen gasten gevonden met deze filters.</p>
      ) : (
        // Elke kolom is een eigen lijst, zodat uitklappen alleen de gasten eronder in die kolom verschuift.
        // De gasten staan om en om verdeeld, dus de volgorde leest nog steeds van links naar rechts.
        <div className={`mt-4 grid items-start gap-3 ${COLUMN_GRID[columnCount]} ${pending ? "opacity-70" : ""}`}>
          {Array.from({ length: columnCount || 1 }, (_, column) => (
            <ul key={column} className={columnCount ? "grid min-w-0 grid-cols-1 content-start gap-3" : "contents"}>
              {filtered.filter((_, i) => i % (columnCount || 1) === column).map(renderGuest)}
            </ul>
          ))}
        </div>
      )}
    </section>
  );
}
