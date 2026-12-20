"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { contrast } from "@/lib/contrast";
import { fontStack } from "@/lib/invitation/fonts";
import type { InvitationTheme, ThemeColors } from "@/lib/invitation/types";
import { DIETARY_ID, isQuestionVisible, type RsvpQuestion } from "@/lib/rsvp-questions";
import type { RsvpLookup, RsvpStatusCode } from "@/lib/rsvp";
import { lookupRsvp, submitRsvp } from "./actions";

type Step = "loading" | "name" | "form" | "done" | "already" | "closed";

const MESSAGES: Partial<Record<RsvpStatusCode, string>> = {
  not_found:
    "We vinden deze naam niet. Typ je voor- en achternaam zoals op de gastenlijst, of neem contact op met het bruidspaar.",
  ambiguous: "Deze naam staat vaker op de lijst. Neem even contact op met het bruidspaar.",
  invalid: "Deze link werkt niet meer. Neem contact op met het bruidspaar.",
  error: "Er ging iets mis. Probeer het zo nog eens.",
};

/** De themakleuren, maar alleen als alles goed leesbaar blijft; anders een rustige lichte of donkere variant. */
function readableColors(t: ThemeColors) {
  const textOk = contrast(t.text, t.background) >= 4.5;
  const background = textOk ? t.background : "#f7f3ec";
  const text = textOk ? t.text : "#2b2623";
  const buttonOk = contrast(t.buttonText, t.buttonBackground) >= 4.5 && contrast(t.buttonBackground, background) >= 2;
  return {
    background,
    text,
    line: textOk ? t.line : "#d9d1c5",
    accent: textOk ? t.accent : "#7a6a5c",
    buttonBackground: buttonOk ? t.buttonBackground : text,
    buttonText: buttonOk ? t.buttonText : background,
  };
}

/** Het reactieformulier, in de kleuren van het thema, als paneel over de uitnodiging. */
export function RsvpSheet({
  token,
  theme,
  questions,
  onClose,
  preview = false,
}: {
  token: string;
  theme: InvitationTheme;
  questions: RsvpQuestion[];
  onClose: () => void;
  /** Voorbeeld in de editor: toont het formulier met een voorbeeldgast. Je kunt erin scrollen, maar niets invullen of aanklikken. */
  preview?: boolean;
}) {
  const c = readableColors(theme.colors);
  const [step, setStep] = useState<Step>(preview ? "form" : "loading");
  const [name, setName] = useState("");
  const [guest, setGuest] = useState<RsvpLookup | null>(preview ? { status: "ok", via: "personal", firstName: "Emma", plusOneName: "Finn" } : null);
  const [attending, setAttending] = useState<boolean | null>(preview ? true : null);
  const [plusOne, setPlusOne] = useState<boolean | null>(preview ? true : null);
  const [dietary, setDietary] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  const showGuest = useCallback((r: RsvpLookup) => {
    setGuest(r);
    setAttending(r.response ? r.response === "attending" : null);
    setPlusOne(r.response === "attending" ? (r.plusOne ?? null) : null);
    setDietary(r.dietary ?? "");
    setAnswers(r.answers ?? {});
    setStep("form");
  }, []);

  const load = useCallback(async () => {
    setStep("loading");
    setError(null);
    const r = await lookupRsvp(token).catch((): RsvpLookup => ({ status: "error" }));
    if (r.status === "ok") showGuest(r);
    else if (r.status === "need_name") setStep("name");
    else {
      setError(MESSAGES[r.status] ?? MESSAGES.error!);
      setStep("closed");
    }
  }, [token, showGuest]);

  useEffect(() => {
    if (!preview) void load();
  }, [load, preview]);

  useEffect(() => {
    if (preview) return;
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose, preview]);

  async function find(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    setError(null);
    const r = await lookupRsvp(token, name).catch((): RsvpLookup => ({ status: "error" }));
    setBusy(false);
    if (r.status === "ok") showGuest(r);
    else if (r.status === "already") setStep("already");
    else setError(MESSAGES[r.status] ?? MESSAGES.error!);
  }

  const visibleQuestions = questions.filter((q) => isQuestionVisible(q, questions, answers));

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (busy || preview) return;
    if (attending === null) return setError("Laat even weten of je komt.");
    if (attending && guest?.plusOneName && plusOne === null) return setError(`Laat ook weten of ${guest.plusOneName} meekomt.`);
    if (attending) {
      const missing = visibleQuestions.find((q) => q.required && !(q.id === DIETARY_ID ? dietary : (answers[q.id] ?? "")).trim());
      if (missing) return setError(`Vul nog even in: ${missing.label}`);
    }
    setBusy(true);
    setError(null);
    const r = await submitRsvp(token, {
      name: guest?.via === "group" ? name : undefined,
      attending,
      plusOne: plusOne === true,
      dietary: attending && visibleQuestions.some((q) => q.id === DIETARY_ID) ? dietary : "",
      // Antwoorden op vragen die de gast niet te zien kreeg (bijvoorbeeld na een gewijzigd antwoord) sturen we niet mee.
      answers: attending ? Object.fromEntries(visibleQuestions.filter((q) => q.id !== DIETARY_ID).map((q) => [q.id, answers[q.id] ?? ""]).filter(([, v]) => v)) : {},
    }).catch(() => ({ status: "error" as const }));
    setBusy(false);
    if (r.status === "ok") setStep("done");
    else if (r.status === "already") setStep("already");
    else setError(MESSAGES[r.status] ?? MESSAGES.error!);
  }

  function someoneElse() {
    setName("");
    setGuest(null);
    setError(null);
    setStep("name");
  }

  const primary: CSSProperties = { background: c.buttonBackground, color: c.buttonText };
  const field = "w-full rounded-xl border px-4 py-3 text-base outline-offset-2";
  const fieldStyle: CSSProperties = { borderColor: c.line, background: "#ffffff", color: "#2b2b2b" };
  const submitClass = "w-full rounded-full px-6 py-3.5 text-sm font-semibold disabled:opacity-60";
  const quietClass = "w-full py-1 text-sm underline underline-offset-4";

  const alert: ReactNode = error && (
    <p role="alert" className="rounded-xl border px-4 py-3 text-sm leading-relaxed" style={{ borderColor: c.accent }}>
      {error}
    </p>
  );

  return (
    <div className="absolute inset-0 z-50 flex items-end bg-black/45" onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal={preview ? undefined : true}
        aria-labelledby="rsvp-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92%] w-full overflow-y-auto overscroll-contain rounded-t-3xl px-6 pt-5 pb-8 shadow-2xl outline-none"
        style={{ background: c.background, color: c.text, fontFamily: fontStack(theme.bodyFont) }}
      >
        {/* In het voorbeeld is de inhoud "inert": niet aan te klikken of in te vullen. Het paneel zelf blijft scrollbaar. */}
        <div inert={preview}>
          <div className="flex items-start justify-between gap-4">
            <h2 id="rsvp-title" className="text-3xl leading-tight" style={{ fontFamily: fontStack(theme.headingFont) }}>
              {step === "done" ? "Bedankt!" : step === "form" && guest?.firstName ? `Hoi ${guest.firstName}` : "Jouw reactie"}
            </h2>
            {!preview && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Sluiten"
                className="grid size-10 shrink-0 place-items-center rounded-full border text-xl leading-none"
                style={{ borderColor: c.line }}
              >
                ×
              </button>
            )}
          </div>

          {step === "loading" && (
            <p role="status" className="mt-6 text-sm">
              Even geduld…
            </p>
          )}

          {step === "closed" && <div className="mt-5 space-y-4">{alert}</div>}

          {step === "name" && (
            <form onSubmit={find} className="mt-5 space-y-4">
              <label htmlFor="rsvp-name" className="block text-sm leading-relaxed">
                Voor wie reageer je? Typ de voor- en achternaam.
              </label>
              <input
                id="rsvp-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                maxLength={170}
                required
                className={field}
                style={fieldStyle}
              />
              {alert}
              <button type="submit" disabled={busy || !name.trim()} className={submitClass} style={primary}>
                {busy ? "Zoeken…" : "Verder"}
              </button>
            </form>
          )}

          {step === "form" && (
            <form onSubmit={send} className="mt-5 space-y-5">
              {preview && (
                <div>
                  <label htmlFor="rsvp-preview-name" className="mb-2 block text-sm font-semibold">
                    Voor- en achternaam
                  </label>
                  <input id="rsvp-preview-name" value="Emma de Vries" readOnly className={field} style={fieldStyle} />
                </div>
              )}
              {guest?.response && (
                <p className="text-sm leading-relaxed">Je hebt al gereageerd. Hieronder kun je je antwoord aanpassen.</p>
              )}
              <Choice
                legend="Ben je erbij?"
                name="attending"
                value={attending}
                onChange={setAttending}
                yes="Ja, ik kom"
                no="Nee, helaas"
                colors={c}
              />
              {attending && guest?.plusOneName && (
                <Choice
                  legend={`Komt ${guest.plusOneName} ook mee?`}
                  name="plus-one"
                  value={plusOne}
                  onChange={setPlusOne}
                  yes="Ja"
                  no="Nee"
                  colors={c}
                />
              )}
              {attending &&
                visibleQuestions.map((q) => (
                  <QuestionField
                    key={q.id}
                    q={q}
                    value={q.id === DIETARY_ID ? dietary : (answers[q.id] ?? "")}
                    onChange={(v) => (q.id === DIETARY_ID ? setDietary(v) : setAnswers((a) => ({ ...a, [q.id]: v })))}
                    colors={c}
                    field={field}
                    fieldStyle={fieldStyle}
                    hasPlusOne={!!guest?.plusOneName}
                  />
                ))}
              {alert}
              <button type="submit" disabled={busy} className={submitClass} style={primary}>
                {busy ? "Versturen…" : "Reactie versturen"}
              </button>
              <p className="text-xs leading-relaxed">
                Het bruidspaar ziet je antwoord in de gastenlijst.{" "}
                <a href="/privacy" target="_blank" rel="noopener" className="underline underline-offset-4">
                  Privacyverklaring
                </a>
              </p>
            </form>
          )}

          {step === "done" && (
            <div role="status" className="mt-5 space-y-4">
              <p className="leading-relaxed">
                {attending ? "Je aanmelding is opgeslagen. Leuk dat je erbij bent!" : "Je afmelding is opgeslagen. Jammer dat je er niet bij kunt zijn."}
              </p>
              <p className="text-sm leading-relaxed">
                {guest?.via === "group"
                  ? "Wil je later iets wijzigen? Gebruik je persoonlijke link of neem contact op met het bruidspaar."
                  : "Wil je later iets wijzigen? Open dan deze link opnieuw."}
              </p>
              <button type="button" onClick={onClose} className={submitClass} style={primary}>
                Terug naar de uitnodiging
              </button>
              {guest?.via === "group" && (
                <button type="button" onClick={someoneElse} className={quietClass}>
                  Ook voor iemand anders reageren
                </button>
              )}
            </div>
          )}

          {step === "already" && (
            <div role="status" className="mt-5 space-y-4">
              <p className="leading-relaxed">
                Voor deze naam is al gereageerd. Wil je iets wijzigen? Gebruik je persoonlijke link of neem contact op met het
                bruidspaar.
              </p>
              <button type="button" onClick={someoneElse} className={submitClass} style={primary}>
                Voor iemand anders reageren
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Choice({
  legend,
  name,
  value,
  onChange,
  yes,
  no,
  colors: c,
}: {
  legend: string;
  name: string;
  value: boolean | null;
  onChange: (v: boolean) => void;
  yes: string;
  no: string;
  colors: ReturnType<typeof readableColors>;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="grid grid-cols-2 gap-3">
        {[
          { v: true, label: yes },
          { v: false, label: no },
        ].map((o) => (
          <label
            key={o.label}
            className="cursor-pointer rounded-xl border-2 px-3 py-3 text-center text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
            style={
              value === o.v
                ? { background: c.buttonBackground, color: c.buttonText, borderColor: c.buttonBackground }
                : { borderColor: c.line }
            }
          >
            <input type="radio" name={name} checked={value === o.v} onChange={() => onChange(o.v)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function QuestionField({
  q,
  value,
  onChange,
  colors: c,
  field,
  fieldStyle,
  hasPlusOne,
}: {
  q: RsvpQuestion;
  value: string;
  onChange: (v: string) => void;
  colors: ReturnType<typeof readableColors>;
  field: string;
  fieldStyle: CSSProperties;
  hasPlusOne: boolean;
}) {
  const id = `rsvp-q-${q.id}`;
  const optional = q.required ? null : <span className="font-normal"> (niet verplicht)</span>;
  if (q.type === "yesno" || q.type === "choice") {
    const options = q.type === "yesno" ? ["Ja", "Nee"] : (q.options ?? []);
    return (
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">
          {q.label}
          {optional}
        </legend>
        <div className={q.type === "yesno" ? "grid grid-cols-2 gap-3" : "grid gap-2"}>
          {options.map((o) => (
            <label
              key={o}
              className="cursor-pointer rounded-xl border-2 px-3 py-3 text-center text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
              style={
                value === o
                  ? { background: c.buttonBackground, color: c.buttonText, borderColor: c.buttonBackground }
                  : { borderColor: c.line }
              }
            >
              <input
                type="radio"
                name={id}
                checked={value === o}
                // Nogmaals klikken op een gekozen, niet-verplichte optie haalt de keuze weg.
                onChange={() => onChange(o)}
                onClick={() => !q.required && value === o && onChange("")}
                className="sr-only"
              />
              {o}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  const hint = q.id === DIETARY_ID ? (hasPlusOne ? "Van jou en je gast" : "Bijvoorbeeld vegetarisch") : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {q.label}
        {optional}
      </label>
      {q.type === "longtext" ? (
        <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} rows={2} maxLength={q.id === DIETARY_ID ? 300 : 500} placeholder={hint} className={field} style={fieldStyle} />
      ) : (
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} maxLength={200} placeholder={hint} className={field} style={fieldStyle} />
      )}
    </div>
  );
}
