"use client";

import { unstable_isUnrecognizedActionError } from "next/navigation";
import { useActionState, useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { CheckIcon, ChevronDownIcon, PenIcon, PlusIcon, Sparkle, TrashIcon, UserIcon } from "@/components/icons";
import { dueLabel } from "@/lib/format";
import { addTodo, deleteTodo, toggleTodo, updateTodo, type TodoFormState } from "../actions";

export type Todo = {
  id: string;
  title: string;
  dueDate: string | null;
  assignee: string | null;
  done: boolean;
  system: boolean;
  createdAt: string;
};

const DEADLINE_QUESTION = "Wat is de deadline van deze taak?";

const ROW_BUTTON =
  "grid size-8 shrink-0 place-items-center rounded-full text-muted/60 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100";

/** Eén regel van het lijstje: vakje om af te vinken, de tekst en rechts wie het doet en de deadline. */
function TodoRow({ todo }: { todo: Todo }) {
  const [optimisticDone, setOptimisticDone] = useOptimistic(todo.done);
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);

  function closeEditor() {
    setEditing(false);
    // Terug naar het potlood, zodat je met het toetsenbord verder kunt.
    requestAnimationFrame(() => editButton.current?.focus());
  }

  function onToggle() {
    startTransition(async () => {
      setOptimisticDone(!optimisticDone);
      await toggleTodo(todo.id, !optimisticDone);
    });
  }

  function onDelete() {
    if (!window.confirm(`“${todo.title}” verwijderen?`)) return;
    startTransition(async () => {
      await deleteTodo(todo.id);
    });
  }

  if (editing) return <TodoEditor todo={todo} onClose={closeEditor} />;

  return (
    <li className={`group flex items-start gap-3.5 border-b border-line/80 px-4 py-3.5 transition last:border-b-0 sm:px-6 ${pending ? "opacity-60" : ""}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={optimisticDone}
        aria-label={optimisticDone ? `${todo.title} weer openzetten` : `${todo.title} afvinken`}
        className="mt-0.5 shrink-0"
      >
        <span
          className={`grid size-6 place-items-center rounded-md border-2 transition ${
            optimisticDone
              ? "border-forest bg-forest text-paper"
              : "border-muted/40 bg-paper text-transparent group-hover:border-forest hover:text-forest/40"
          }`}
        >
          <CheckIcon width={15} height={15} strokeWidth={3} />
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`leading-snug font-medium break-words transition ${
            optimisticDone ? "text-muted line-through decoration-forest/50 decoration-2" : ""
          }`}
        >
          {todo.title}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span>{optimisticDone ? "Afgerond" : dueLabel(todo.dueDate)}</span>
          {todo.assignee && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blush/70 px-2 py-0.5 font-medium text-clay">
              <UserIcon width={11} height={11} />
              {todo.assignee}
            </span>
          )}
          {todo.system && (
            <span className="eyebrow rounded-full bg-cream px-2 py-0.5 text-[0.55rem] text-muted">Automatisch</span>
          )}
        </p>
      </div>

      <button
        ref={editButton}
        type="button"
        onClick={() => setEditing(true)}
        disabled={pending}
        aria-label={`${todo.title} wijzigen`}
        className={`${ROW_BUTTON} hover:bg-sage/60 hover:text-forest`}
      >
        <PenIcon width={15} height={15} />
      </button>

      {!todo.system && (
        <button
          type="button"
          onClick={onDelete}
          disabled={pending}
          aria-label={`${todo.title} verwijderen`}
          className={`${ROW_BUTTON} -ml-2 hover:bg-blush/60 hover:text-clay`}
        >
          <TrashIcon width={15} height={15} />
        </button>
      )}
    </li>
  );
}

/** Dezelfde regel, maar dan om titel, wie en wanneer aan te passen. */
function TodoEditor({ todo, onClose }: { todo: Todo; onClose: () => void }) {
  const [form, setForm] = useState({ title: todo.title, assignee: todo.assignee ?? "", dueDate: todo.dueDate ?? "" });
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startSaving(async () => {
      try {
        const result = await updateTodo(todo.id, form);
        if (result.error) setError(result.error);
        else onClose();
      } catch (e) {
        setError(
          unstable_isUnrecognizedActionError(e)
            ? "Er staat een nieuwe versie online. Ververs de pagina en probeer het opnieuw."
            : "De wijziging kon niet worden opgeslagen. Probeer het opnieuw.",
        );
      }
    });
  }

  return (
    <li className="border-b border-line/80 bg-cream/40 px-4 py-4 last:border-b-0 sm:px-6">
      <form onSubmit={onSubmit} onKeyDown={(e) => e.key === "Escape" && onClose()} className="space-y-3">
        {todo.system ? (
          <p className="font-medium">
            {todo.title} <span className="text-xs font-normal text-muted">· de titel van een automatisch item ligt vast</span>
          </p>
        ) : (
          <input
            className="field"
            value={form.title}
            onChange={(e) => set({ title: e.target.value })}
            required
            maxLength={160}
            autoFocus
            aria-label="Titel"
          />
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs text-muted">Wie pakt het op?</span>
            <input className="field" value={form.assignee} onChange={(e) => set({ assignee: e.target.value })} maxLength={80} autoFocus={todo.system} placeholder="Optioneel" />
          </label>
          <div>
            <span className="mb-1 flex justify-between gap-2 text-xs text-muted">
              <label htmlFor={`deadline-${todo.id}`}>{DEADLINE_QUESTION}</label>
              {form.dueDate && (
                <button type="button" onClick={() => set({ dueDate: "" })} className="underline underline-offset-4 hover:text-ink">
                  Wissen
                </button>
              )}
            </span>
            <input id={`deadline-${todo.id}`} className="field" type="date" value={form.dueDate} onChange={(e) => set({ dueDate: e.target.value })} />
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-blush/60 px-4 py-2.5 text-sm text-clay">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="rounded-full bg-forest px-5 py-2 text-sm font-medium text-paper transition hover:bg-forest-deep disabled:opacity-60">
            {saving ? "Opslaan…" : "Opslaan"}
          </button>
          <button type="button" onClick={onClose} className="rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium hover:bg-sage/60">
            Annuleren
          </button>
        </div>
      </form>
    </li>
  );
}

export function TodoBoard({ todos }: { todos: Todo[] }) {
  const [state, formAction, adding] = useActionState<TodoFormState, FormData>(addTodo, {
    error: null,
    saved: 0,
  });
  const formRef = useRef<HTMLFormElement>(null);
  const [showDone, setShowDone] = useState(true);
  const [more, setMore] = useState(false);

  useEffect(() => {
    if (state.saved > 0 && !state.error) {
      formRef.current?.reset();
      formRef.current?.querySelector<HTMLInputElement>("input[name=title]")?.focus();
    }
  }, [state.saved, state.error]);

  const open = todos.filter((t) => !t.done);
  const done = todos.filter((t) => t.done).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pct = todos.length ? Math.round((done.length / todos.length) * 100) : 0;

  return (
    <section className="card overflow-hidden">
      {/* Kop met voortgang */}
      <div className="border-b border-line bg-cream/60 px-4 py-5 sm:px-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-serif text-2xl font-medium">Onze to-do lijst</h2>
          <span className="text-sm text-muted">
            {done.length} van {todos.length} afgevinkt
          </span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-forest transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Nieuwe regel onderaan de kop: typ en druk op enter */}
      <form ref={formRef} action={formAction} className="border-b border-line px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-6 shrink-0 place-items-center rounded-md border-2 border-dashed border-muted/40 text-muted/60">
            <PlusIcon width={14} height={14} />
          </span>
          <input
            name="title"
            required
            maxLength={160}
            aria-label="Nieuwe to-do"
            onFocus={() => setMore(true)}
            onChange={() => setMore(true)}
            placeholder="Nieuwe to-do toevoegen, bijvoorbeeld: Fotograaf boeken"
            className="min-w-0 flex-1 bg-transparent py-1.5 outline-none placeholder:text-muted/70"
          />
          <button
            type="button"
            onClick={() => setMore((v) => !v)}
            aria-expanded={more}
            className="hidden items-center gap-1 rounded-full px-3 py-1.5 text-xs text-muted hover:bg-cream sm:flex"
          >
            Wie &amp; wanneer
            <ChevronDownIcon width={13} height={13} className={`transition ${more ? "rotate-180" : ""}`} />
          </button>
          <button type="submit" disabled={adding} className="rounded-full bg-forest px-4 py-2 text-sm font-medium text-paper transition hover:bg-forest-deep disabled:opacity-60">
            {adding ? "…" : "Toevoegen"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMore((v) => !v)}
          aria-expanded={more}
          className="mt-2 ml-9 flex items-center gap-1 text-xs text-muted sm:hidden"
        >
          Wie &amp; wanneer
          <ChevronDownIcon width={13} height={13} className={`transition ${more ? "rotate-180" : ""}`} />
        </button>

        <div className={`${more ? "mt-3 grid" : "hidden"} gap-3 sm:ml-9 sm:grid-cols-2`}>
          <label className="block">
            <span className="mb-1 block text-xs text-muted">Wie pakt het op?</span>
            <input name="assignee" maxLength={80} placeholder="Optioneel" className="field" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted">{DEADLINE_QUESTION}</span>
            <input name="due_date" type="date" className="field" />
          </label>
        </div>

        {state.error && (
          <p role="alert" className="mt-3 rounded-xl bg-blush/60 px-4 py-2.5 text-sm text-clay sm:ml-9">
            {state.error}
          </p>
        )}
      </form>

      {/* Het lijstje: eerst wat nog moet, dan wat af is */}
      {open.length > 0 ? (
        <ul>
          {open.map((t) => (
            <TodoRow key={t.id} todo={t} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center px-6 py-10 text-center">
          <Sparkle className="text-clay" />
          <p className="mt-3 font-serif text-xl">Alles is afgevinkt</p>
          <p className="mt-1 text-sm text-muted">Geniet even van het moment.</p>
        </div>
      )}

      {done.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setShowDone((v) => !v)}
            aria-expanded={showDone}
            className="flex w-full items-center justify-between border-y border-line bg-cream/60 px-4 py-2.5 text-left text-sm text-muted sm:px-6"
          >
            <span className="eyebrow">Afgevinkt ({done.length})</span>
            <ChevronDownIcon width={16} height={16} className={`transition ${showDone ? "rotate-180" : ""}`} />
          </button>
          {showDone && (
            <ul>
              {done.map((t) => (
                <TodoRow key={t.id} todo={t} />
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
