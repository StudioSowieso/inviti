// Stilstaande voorbeelden van het reactieformulier en de reacties in de gastenlijst.
// De teksten volgen de echte schermen (rsvp-sheet.tsx en RSVP_LABEL). Het zijn voorbeelden met verzonnen namen,
// daarom niet voorlezen en niet gebruiken als zoekfragment; de figuur zelf heeft een beschrijving.

function Pill({ children, active = false }: { children: React.ReactNode; active?: boolean }) {
  return (
    <span
      className={`flex-1 rounded-full border px-3 py-2.5 text-center text-sm font-semibold ${
        active ? "border-forest bg-forest text-paper" : "border-line bg-paper"
      }`}
    >
      {children}
    </span>
  );
}

export function RsvpFormMock() {
  return (
    <figure>
      <div
        role="img"
        aria-label="Voorbeeld van het RSVP-formulier: de gast kiest of die komt, geeft aan of de +1 meekomt, vult dieetwensen in en beantwoordt een eigen vraag over vervoer."
      >
        <div aria-hidden data-nosnippet="" className="card mx-auto max-w-sm rounded-[1.75rem] p-6">
          <p className="font-serif text-3xl leading-tight font-medium">Hoi Lotte</p>
          <p className="mt-5 text-sm font-semibold">Ben je erbij?</p>
          <div className="mt-2 flex gap-2">
            <Pill active>Ja, ik kom</Pill>
            <Pill>Nee, helaas</Pill>
          </div>
          <p className="mt-5 text-sm font-semibold">Komt Daan ook mee?</p>
          <div className="mt-2 flex gap-2">
            <Pill active>Ja</Pill>
            <Pill>Nee</Pill>
          </div>
          <p className="mt-5 text-sm font-semibold">
            Dieetwensen of allergieën <span className="font-normal">(niet verplicht)</span>
          </p>
          <p className="mt-2 rounded-xl border border-line bg-white px-4 py-3 text-sm">Vegetarisch</p>
          <p className="mt-5 text-sm font-semibold">
            Met welk vervoer komen jullie? <span className="font-normal">(niet verplicht)</span>
          </p>
          <div className="mt-2 flex gap-2">
            <Pill active>Auto</Pill>
            <Pill>OV</Pill>
            <Pill>Fiets</Pill>
          </div>
          <p className="mt-5 rounded-full bg-forest px-6 py-3.5 text-center text-sm font-semibold text-paper">Reactie versturen</p>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-sm text-ink/65">Dit ziet jullie gast (voorbeeld)</figcaption>
    </figure>
  );
}

const ROWS = [
  { name: "Lotte de Vries", extra: "+1 komt mee · vegetarisch · komt met de auto", status: "Aanwezig", tone: "bg-sage text-forest" },
  { name: "Daan Bakker", extra: "Geen dieetwensen · komt met de fiets", status: "Aanwezig", tone: "bg-sage text-forest" },
  { name: "Sam Jansen", extra: "", status: "Afgemeld", tone: "bg-blush text-clay" },
  { name: "Marga Zeilen", extra: "", status: "Geen reactie", tone: "bg-cream text-muted" },
];

export function ResponsesMock() {
  return (
    <figure className="mt-10">
      <div role="img" aria-label="Voorbeeld van de gastenlijst met per gast de status Aanwezig, Afgemeld of Geen reactie.">
        <div aria-hidden data-nosnippet="" className="mx-auto max-w-xl space-y-2">
          {ROWS.map((r) => (
            <div key={r.name} className="card flex items-center justify-between gap-3 p-4">
              <span className="min-w-0">
                <span className="block font-medium">{r.name}</span>
                {r.extra && <span className="block text-sm text-ink/65">{r.extra}</span>}
              </span>
              <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${r.tone}`}>{r.status}</span>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="mt-3 text-center text-sm text-ink/65">Zo komen de antwoorden bij jullie binnen (voorbeeld)</figcaption>
    </figure>
  );
}
