/**
 * Eigen vragen bij de RSVP. Het bruidspaar stelt ze in bij de stap "RSVP" van de uitnodiging; ze staan in
 * `config.rsvpQuestions`. "Voor- en achternaam" en "Kom je?" staan altijd in het formulier en zijn geen onderdeel
 * van deze lijst. De dieetwensen zijn de standaardvraag in de lijst, maar mogen worden weggehaald.
 */

export type RsvpQuestionType = "text" | "longtext" | "choice" | "yesno";

export type RsvpQuestion = {
  /** Vast id (a-z, 0-9, _). "dietary" is de dieetwens en loopt via het bestaande dieetveld van de gast. */
  id: string;
  type: RsvpQuestionType;
  label: string;
  /** Alleen bij `choice`: de antwoorden waaruit de gast kiest. */
  options?: string[];
  required: boolean;
  /** Toon deze vraag alleen als de gast bij vraag `id` (een keuzevraag of ja/nee-vraag) dit `answer` koos. */
  showIf?: { id: string; answer: string };
};

export const DIETARY_ID = "dietary";
export const MAX_RSVP_QUESTIONS = 12;
export const MAX_RSVP_OPTIONS = 8;

export const QUESTION_TYPES: { id: RsvpQuestionType; label: string; hint: string }[] = [
  { id: "text", label: "Kort antwoord", hint: "Eén regel tekst" },
  { id: "longtext", label: "Lang antwoord", hint: "Meerdere regels tekst" },
  { id: "choice", label: "Keuzevraag", hint: "De gast kiest uit jouw opties" },
  { id: "yesno", label: "Ja of nee", hint: "Twee knoppen" },
];

export const DEFAULT_RSVP_QUESTIONS: RsvpQuestion[] = [
  { id: DIETARY_ID, type: "longtext", label: "Dieetwensen of allergieën", required: false },
];

/** Voorbeeldvragen die je erbij kunt slepen. */
export type RsvpPreset = { key: string; title: string; hint: string; question: Omit<RsvpQuestion, "id"> };

export const RSVP_PRESETS: RsvpPreset[] = [
  {
    key: "transport",
    title: "Met welk vervoer komen jullie?",
    hint: "Keuzevraag: auto, openbaar vervoer, fiets",
    question: { type: "choice", label: "Met welk vervoer komen jullie?", options: ["Met de auto", "Met het openbaar vervoer", "Met de fiets", "Anders"], required: false },
  },
  {
    key: "overnight",
    title: "Is een overnachting nodig?",
    hint: "Ja of nee",
    question: { type: "yesno", label: "Is een overnachting nodig?", required: false },
  },
  {
    key: "song",
    title: "Is er een nummer gewenst voor de feestavond?",
    hint: "Kort antwoord, bijvoorbeeld artiest en titel",
    question: { type: "text", label: "Is er een nummer gewenst voor de feestavond?", required: false },
  },
  {
    key: "tip",
    title: "Een tip voor het bruidspaar",
    hint: "Lang antwoord",
    question: { type: "longtext", label: "Een tip voor het bruidspaar", required: false },
  },
  {
    key: "memory",
    title: "Een herinnering of anekdote",
    hint: "Lang antwoord, handig voor een speech of filmpje",
    question: { type: "longtext", label: "Een herinnering of anekdote", required: false },
  },
  {
    key: "part",
    title: "Bij welk deel van de dag ben je erbij?",
    hint: "Keuzevraag: ceremonie, diner, feest",
    question: { type: "choice", label: "Bij welk deel van de dag ben je erbij?", options: ["De hele dag", "Ceremonie en diner", "Alleen het feest"], required: false },
  },
  {
    key: "phone",
    title: "Wat is je telefoonnummer?",
    hint: "Kort antwoord, voor een bericht op de dag zelf",
    question: { type: "text", label: "Wat is je telefoonnummer?", required: false },
  },
  {
    key: "email",
    title: "Wat is je emailadres?",
    hint: "Kort antwoord, voor updates of een bericht voor de dag zelf",
    question: { type: "text", label: "Wat is je emailadres?", required: false },
  },
  {
    key: "custom",
    title: "Eigen vraag",
    hint: "Bedenk zelf de vraag en het soort antwoord",
    question: { type: "text", label: "Jouw vraag", required: false },
  },
];

const ID_RE = /^[a-z0-9_]{2,24}$/;

/** Een willekeurig id voor een nieuwe vraag. */
export function makeQuestionId() {
  return `q${Math.random().toString(36).slice(2, 9)}`.slice(0, 12);
}

/** Maakt van een voorbeeldvraag een echte vraag met een eigen id. */
export function questionFromPreset(preset: RsvpPreset, taken: Set<string>): RsvpQuestion {
  let id = makeQuestionId();
  while (taken.has(id)) id = makeQuestionId();
  return { id, ...preset.question, options: preset.question.options ? [...preset.question.options] : undefined };
}

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/**
 * Controleert opgeslagen vragen. Ontbreekt de lijst (oudere uitnodiging), dan krijgt de uitnodiging de standaardvraag.
 * Een lege lijst blijft leeg: het bruidspaar heeft dan bewust niets extra's gekozen.
 */
export function normalizeRsvpQuestions(raw: unknown): RsvpQuestion[] {
  if (!Array.isArray(raw)) return DEFAULT_RSVP_QUESTIONS.map((q) => ({ ...q }));
  const seen = new Set<string>();
  const out: RsvpQuestion[] = [];
  const conditions = new Map<string, { id: string; answer: string }>();
  for (const r of raw) {
    if (out.length >= MAX_RSVP_QUESTIONS) break;
    if (typeof r !== "object" || r === null) continue;
    const rec = r as Record<string, unknown>;
    const id = typeof rec.id === "string" && ID_RE.test(rec.id) && !seen.has(rec.id) ? rec.id : "";
    const type = rec.type === "text" || rec.type === "longtext" || rec.type === "choice" || rec.type === "yesno" ? rec.type : null;
    const label = clip(rec.label, 120);
    if (!id || !type || !label) continue;
    // De dieetwens heeft een vast type; hij loopt via het dieetveld van de gast.
    const finalType: RsvpQuestionType = id === DIETARY_ID ? "longtext" : type;
    const question: RsvpQuestion = { id, type: finalType, label, required: rec.required === true };
    if (finalType === "choice") {
      const options = Array.isArray(rec.options)
        ? Array.from(new Set(rec.options.map((o) => clip(o, 60)).filter(Boolean))).slice(0, MAX_RSVP_OPTIONS)
        : [];
      if (options.length < 2) continue;
      question.options = options;
    }
    const cond = typeof rec.showIf === "object" && rec.showIf !== null ? (rec.showIf as Record<string, unknown>) : null;
    if (cond && typeof cond.id === "string" && typeof cond.answer === "string") conditions.set(id, { id: cond.id, answer: cond.answer });
    seen.add(id);
    out.push(question);
  }

  // Een voorwaarde blijft alleen staan als de andere vraag bestaat, het antwoord daar echt een optie is en er geen lus ontstaat.
  const byId = new Map(out.map((q) => [q.id, q]));
  for (const q of out) {
    const c = conditions.get(q.id);
    if (!c) continue;
    const src = byId.get(c.id);
    const valid = !!src && src.id !== q.id && (src.type === "yesno" ? c.answer === "Ja" || c.answer === "Nee" : src.type === "choice" && !!src.options?.includes(c.answer));
    if (!valid) continue;
    q.showIf = c;
    if (dependsOn(c.id, q.id, byId)) delete q.showIf;
  }
  return out;
}

/** Hangt vraag `id` (direct of via andere vragen) af van een antwoord op vraag `target`? */
export function dependsOn(id: string, target: string, byId: Map<string, RsvpQuestion>, depth = 0): boolean {
  if (depth > MAX_RSVP_QUESTIONS) return true;
  const next = byId.get(id)?.showIf?.id;
  if (!next) return false;
  return next === target || dependsOn(next, target, byId, depth + 1);
}

/** Krijgt de gast deze vraag te zien, gegeven wat die tot nu toe antwoordde? */
export function isQuestionVisible(q: RsvpQuestion, all: RsvpQuestion[], answers: Record<string, string>, depth = 0): boolean {
  if (!q.showIf) return true;
  if (depth > MAX_RSVP_QUESTIONS) return false;
  const src = all.find((x) => x.id === q.showIf!.id);
  if (!src) return true;
  return isQuestionVisible(src, all, answers, depth + 1) && (answers[src.id] ?? "") === q.showIf.answer;
}

/** De antwoorden die een gast gaf, per vraag-id. */
export type RsvpAnswers = Record<string, string>;
