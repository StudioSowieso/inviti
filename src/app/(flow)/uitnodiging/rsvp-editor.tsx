"use client";

import { useState } from "react";
import { ChevronDownIcon, GripIcon, LockIcon, PlusIcon, TrashIcon, XIcon } from "@/components/icons";
import {
  DIETARY_ID,
  MAX_RSVP_OPTIONS,
  MAX_RSVP_QUESTIONS,
  QUESTION_TYPES,
  RSVP_PRESETS,
  dependsOn,
  questionFromPreset,
  type RsvpPreset,
  type RsvpQuestion,
  type RsvpQuestionType,
} from "@/lib/rsvp-questions";

/** Wat het bruidspaar bij de RSVP kan vragen: vaste vragen, een lijst eigen vragen en voorbeelden om erbij te slepen. */
export function RsvpEditor({
  questions,
  onChange,
}: {
  questions: RsvpQuestion[];
  onChange: (next: RsvpQuestion[]) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  // Wat er nu gesleept wordt: een vraag uit de lijst (om te verplaatsen) of een voorbeeld (om toe te voegen).
  const [drag, setDrag] = useState<{ kind: "question"; id: string } | { kind: "preset"; key: string } | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const full = questions.length >= MAX_RSVP_QUESTIONS;
  const usedLabels = new Set(questions.map((q) => q.label.trim().toLowerCase()));
  const presets = RSVP_PRESETS.filter((p) => p.key === "custom" || !usedLabels.has(p.question.label.toLowerCase()));

  function insert(preset: RsvpPreset, beforeId: string | null) {
    if (full) return;
    const q = questionFromPreset(preset, new Set(questions.map((x) => x.id)));
    const at = beforeId ? questions.findIndex((x) => x.id === beforeId) : -1;
    const next = [...questions];
    next.splice(at === -1 ? next.length : at, 0, q);
    onChange(next);
    // Een eigen vraag open je meteen, zodat je de tekst kunt aanpassen.
    if (preset.key === "custom") setOpenId(q.id);
  }

  function move(id: string, beforeId: string | null) {
    if (id === beforeId) return;
    const from = questions.findIndex((x) => x.id === id);
    if (from === -1) return;
    const next = [...questions];
    const [item] = next.splice(from, 1);
    const at = beforeId ? next.findIndex((x) => x.id === beforeId) : -1;
    next.splice(at === -1 ? next.length : at, 0, item);
    onChange(next);
  }

  function nudge(id: string, dir: -1 | 1) {
    const i = questions.findIndex((x) => x.id === id);
    const j = i + dir;
    if (i === -1 || j < 0 || j >= questions.length) return;
    const next = [...questions];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  function patch(id: string, p: Partial<RsvpQuestion>) {
    onChange(questions.map((q) => (q.id === id ? { ...q, ...p } : q)));
  }

  function remove(id: string) {
    // Vragen die alleen bij een antwoord op deze vraag verschenen, worden weer gewone vragen.
    onChange(questions.filter((q) => q.id !== id).map((q) => (q.showIf?.id === id ? { ...q, showIf: undefined } : q)));
    if (openId === id) setOpenId(null);
  }

  function dropOn(beforeId: string | null) {
    if (drag?.kind === "question") move(drag.id, beforeId);
    else if (drag?.kind === "preset") {
      const preset = RSVP_PRESETS.find((p) => p.key === drag.key);
      if (preset) insert(preset, beforeId);
    }
    setDrag(null);
    setOverId(null);
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-clay">Standaard in formulier, niet te verwijderen</p>
        <ul className="mt-3 space-y-2.5">
          <LockedRow title="Voor- en achternaam" hint="Zo weten jullie wie er reageert. Kan niet worden verwijderd." />
          <LockedRow title="Kom je wel of niet?" hint="Ja of nee. Heeft een gast een +1, dan vragen we ook of die meekomt." />
        </ul>
      </div>

      <div>
        <p className="eyebrow text-clay">
          Jullie vragen ({questions.length}/{MAX_RSVP_QUESTIONS})
        </p>
        <p className="mt-1 text-sm text-muted">
          Gasten die niet komen, krijgen deze vragen niet. Sleep een vraag om de volgorde te wijzigen.
        </p>

        {questions.length === 0 && (
          <div
            onDragOver={(e) => drag && e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              dropOn(null);
            }}
            className="mt-3 rounded-2xl border border-dashed border-muted/60 bg-cream/40 px-4 py-6 text-center text-sm text-muted"
          >
            Nog geen extra vragen. Sleep een voorbeeld hierheen of kies hieronder een voorbeeld.
          </div>
        )}

        <ul className="mt-3 space-y-2.5">
          {questions.map((q, idx) => {
            const open = openId === q.id;
            const dropTarget = overId === q.id && drag && !(drag.kind === "question" && drag.id === q.id);
            return (
              <li
                key={q.id}
                draggable={!open}
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", q.id);
                  e.dataTransfer.effectAllowed = "move";
                  setDrag({ kind: "question", id: q.id });
                }}
                onDragOver={(e) => {
                  if (!drag) return;
                  e.preventDefault();
                  setOverId(q.id);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  dropOn(q.id);
                }}
                onDragEnd={() => {
                  setDrag(null);
                  setOverId(null);
                }}
                className={`overflow-hidden rounded-2xl border bg-paper transition ${
                  drag?.kind === "question" && drag.id === q.id ? "border-clay opacity-50" : dropTarget ? "border-forest ring-2 ring-forest/30" : "border-line"
                }`}
              >
                <div className="flex items-center gap-2 p-2.5 pr-3 sm:gap-3">
                  <span className="grid size-8 shrink-0 cursor-grab place-items-center text-muted" aria-hidden="true">
                    <GripIcon width={18} height={18} />
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : q.id)}
                    aria-expanded={open}
                    className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{q.label}</span>
                      <span className="block truncate text-sm text-muted">
                        {typeLabel(q)}
                        {q.required ? " · verplicht" : ""}
                        {conditionLabel(q, questions)}
                      </span>
                    </span>
                    <ChevronDownIcon width={16} height={16} className={`shrink-0 text-muted transition ${open ? "rotate-180" : ""}`} />
                  </button>
                  <span className="flex shrink-0 flex-col">
                    <MiniMove dir={-1} disabled={idx === 0} onClick={() => nudge(q.id, -1)} />
                    <MiniMove dir={1} disabled={idx === questions.length - 1} onClick={() => nudge(q.id, 1)} />
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(q.id)}
                    aria-label={`${q.label} verwijderen`}
                    className="grid size-9 shrink-0 place-items-center rounded-full text-clay hover:bg-blush/60"
                  >
                    <TrashIcon width={17} height={17} />
                  </button>
                </div>
                {open && <QuestionFields q={q} questions={questions} onChange={(p) => patch(q.id, p)} />}
              </li>
            );
          })}
        </ul>

        {questions.length > 0 && (
          <div
            onDragOver={(e) => drag && e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              dropOn(null);
            }}
            className={`mt-2.5 rounded-2xl border border-dashed px-4 py-3 text-center text-xs text-muted transition ${
              drag ? "border-forest bg-sage/30" : "border-transparent"
            }`}
          >
            {drag ? "Laat los om onderaan toe te voegen" : ""}
          </div>
        )}
      </div>

      <div>
        <p className="eyebrow text-clay">Voorbeeldvragen</p>
        <p className="mt-1 text-sm text-muted">
          {full ? "Jullie hebben het maximum aantal vragen bereikt." : "Sleep een vraag naar jullie lijst, of tik erop om hem toe te voegen."}
        </p>
        <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {presets.map((p) => (
            <li key={p.key} className="min-w-0">
              <button
                type="button"
                disabled={full}
                draggable={!full}
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", p.key);
                  e.dataTransfer.effectAllowed = "copy";
                  setDrag({ kind: "preset", key: p.key });
                }}
                onDragEnd={() => {
                  setDrag(null);
                  setOverId(null);
                }}
                onClick={() => insert(p, null)}
                className="flex w-full cursor-grab items-center gap-3 rounded-2xl border border-dashed border-muted/60 bg-cream/40 p-2.5 text-left transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sage text-forest" aria-hidden="true">
                  <GripIcon width={18} height={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{p.title}</span>
                  <span className="block truncate text-sm text-muted">{p.hint}</span>
                </span>
                <PlusIcon width={18} height={18} className="mr-1 shrink-0 text-forest" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <p className="rounded-xl bg-cream px-4 py-3 text-sm leading-relaxed text-muted">
        De antwoorden komen in jullie gastenlijst te staan. Daar kunnen jullie filteren en alles exporteren naar Excel.
      </p>
    </div>
  );
}

function typeLabel(q: RsvpQuestion) {
  if (q.id === DIETARY_ID) return "Lang antwoord · standaardvraag";
  const t = QUESTION_TYPES.find((x) => x.id === q.type)?.label ?? "";
  return q.type === "choice" ? `${t} · ${q.options?.filter((o) => o.trim()).length ?? 0} opties` : t;
}

/** " · alleen bij: <vraag> = <antwoord>" voor een vraag met een voorwaarde. */
function conditionLabel(q: RsvpQuestion, all: RsvpQuestion[]) {
  if (!q.showIf) return "";
  const src = all.find((x) => x.id === q.showIf!.id);
  return src ? ` · alleen bij "${src.label}": ${q.showIf.answer}` : "";
}

function LockedRow({ title, hint }: { title: string; hint: string }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-line bg-cream/60 p-2.5 pr-4">
      <span className="grid size-8 shrink-0 place-items-center text-line" aria-hidden="true">
        <LockIcon width={17} height={17} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-muted">{hint}</span>
      </span>
    </li>
  );
}

function MiniMove({ dir, disabled, onClick }: { dir: -1 | 1; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={dir === -1 ? "Omhoog verplaatsen" : "Omlaag verplaatsen"}
      className="grid size-7 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-ink disabled:opacity-25"
    >
      <ChevronDownIcon width={15} height={15} className={dir === -1 ? "rotate-180" : ""} />
    </button>
  );
}

function QuestionFields({ q, questions, onChange }: { q: RsvpQuestion; questions: RsvpQuestion[]; onChange: (p: Partial<RsvpQuestion>) => void }) {
  const isDietary = q.id === DIETARY_ID;
  // Alleen keuzevragen en ja/nee-vragen kunnen een voorwaarde zijn, en nooit een vraag die zelf van deze vraag afhangt.
  const byId = new Map(questions.map((x) => [x.id, x]));
  const sources = questions.filter((x) => x.id !== q.id && x.id !== DIETARY_ID && (x.type === "choice" || x.type === "yesno") && !dependsOn(x.id, q.id, byId));
  const answersOf = (s: RsvpQuestion) => (s.type === "yesno" ? ["Ja", "Nee"] : (s.options ?? []).filter((o) => o.trim()));
  const source = q.showIf ? byId.get(q.showIf.id) : undefined;
  const sourceAnswers = source ? answersOf(source) : [];
  const brokenCondition = !!q.showIf && (!source || !sourceAnswers.includes(q.showIf.answer));
  const options = q.options ?? [];
  const filled = options.filter((o) => o.trim()).length;

  function setType(type: RsvpQuestionType) {
    onChange({ type, options: type === "choice" ? (options.length >= 2 ? options : ["", ""]) : undefined });
  }

  return (
    <div className="space-y-4 border-t border-line bg-cream/50 p-4 sm:p-5">
      <label className="block">
        <span className="mb-2 block text-sm font-medium">Vraag</span>
        <input value={q.label} maxLength={120} onChange={(e) => onChange({ label: e.target.value })} className="field" />
      </label>

      {!isDietary && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Soort antwoord</legend>
          <div className="flex flex-wrap gap-2">
            {QUESTION_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                title={t.hint}
                aria-pressed={q.type === t.id}
                onClick={() => setType(t.id)}
                className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                  q.type === t.id ? "bg-forest text-paper" : "bg-paper text-ink ring-1 ring-line hover:bg-sage/60"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {q.type === "choice" && (
        <div>
          <p className="mb-2 text-sm font-medium">Opties</p>
          <ul className="space-y-2">
            {options.map((o, i) => (
              <li key={i} className="flex items-center gap-2">
                <input
                  value={o}
                  maxLength={60}
                  aria-label={`Optie ${i + 1}`}
                  placeholder={`Optie ${i + 1}`}
                  onChange={(e) => onChange({ options: options.map((x, j) => (j === i ? e.target.value : x)) })}
                  className="field min-w-0 flex-1 !py-2"
                />
                <button
                  type="button"
                  disabled={options.length <= 2}
                  onClick={() => onChange({ options: options.filter((_, j) => j !== i) })}
                  aria-label={`Optie ${i + 1} verwijderen`}
                  className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-blush/60 hover:text-clay disabled:opacity-30"
                >
                  <XIcon width={16} height={16} />
                </button>
              </li>
            ))}
          </ul>
          {options.length < MAX_RSVP_OPTIONS && (
            <button
              type="button"
              onClick={() => onChange({ options: [...options, ""] })}
              className="mt-2 text-sm font-medium text-clay underline-offset-4 hover:underline"
            >
              + Optie toevoegen
            </button>
          )}
          {filled < 2 && (
            <p role="alert" className="mt-2 text-sm text-clay">
              Vul minstens twee opties in, anders wordt deze vraag niet bewaard.
            </p>
          )}
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-medium">Laat deze vraag alleen zien bij reactie op andere vraag met</p>
        {sources.length === 0 ? (
          <p className="text-sm text-muted">Voeg eerst een keuzevraag of ja/nee-vraag toe. Daarop kun je deze vraag laten afhangen.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              aria-label="Andere vraag"
              value={q.showIf?.id ?? ""}
              onChange={(e) => {
                const s = sources.find((x) => x.id === e.target.value);
                onChange({ showIf: s ? { id: s.id, answer: answersOf(s)[0] ?? "" } : undefined });
              }}
              className="field"
            >
              <option value="">Altijd tonen</option>
              {sources.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            {q.showIf && (
              <select
                aria-label="Antwoord op die vraag"
                value={sourceAnswers.includes(q.showIf.answer) ? q.showIf.answer : ""}
                onChange={(e) => onChange({ showIf: { id: q.showIf!.id, answer: e.target.value } })}
                className="field"
              >
                <option value="" disabled>
                  Kies een antwoord
                </option>
                {sourceAnswers.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
        {brokenCondition && (
          <p role="alert" className="mt-2 text-sm text-clay">
            Het gekozen antwoord of de andere vraag bestaat niet meer. Kies opnieuw, anders wordt deze vraag altijd getoond.
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium">
          Verplicht invullen
          <span className="block text-xs font-normal text-muted">Gasten die komen moeten deze vraag beantwoorden.</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={q.required}
          aria-label="Verplicht invullen"
          onClick={() => onChange({ required: !q.required })}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${q.required ? "bg-forest" : "bg-line"}`}
        >
          <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-paper shadow transition ${q.required ? "translate-x-5" : ""}`} />
        </button>
      </div>
    </div>
  );
}
