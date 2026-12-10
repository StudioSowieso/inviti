import type { ReactNode } from "react";
import Link from "next/link";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, Sparkle } from "@/components/icons";
import { Eyebrow } from "@/components/landing/bits";
import { InteractivePhone, type PhoneExample } from "@/components/landing/interactive-phone";
import { PhoneFrame } from "@/components/landing/phone";
import { PRICE_LABEL } from "@/lib/stripe";

// De tekstblokken van de homepage, opgebouwd volgens het SEO/GEO-plan: elke kop krijgt meteen een
// direct antwoord. Zet hier alleen beloften neer die de app vandaag echt waarmaakt.

const H2 = "font-serif text-4xl leading-[1.06] font-medium sm:text-5xl";
const LEAD = "mt-6 leading-relaxed text-ink/75";

/** Duidelijke knop onder een blok. */
function ButtonLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="cta mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-forest px-7 py-3.5 text-center font-semibold text-paper shadow-[0_10px_24px_-12px_rgb(90_65_54/0.55)] transition"
    >
      {children} <ChevronRightIcon width={16} height={16} className="shrink-0" />
    </Link>
  );
}

function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mt-8 inline-flex items-center gap-2 font-medium text-forest underline-offset-4 hover:underline">
      {children} <ChevronRightIcon width={16} height={16} />
    </Link>
  );
}

/** Voorbeelden in de telefoon, in de volgorde van de pijltjes. */
const PHONE_EXAMPLES: PhoneExample[] = [
  { slug: "sweet", name: "Zoet", animation: "envelope" },
  { slug: "leaf", name: "Blad", animation: "reveal" },
  { slug: "bourgondisch", name: "Bourgondisch", animation: "reveal" },
  { slug: "illustrated", name: "Proost", animation: "envelope" },
  { slug: "flowers", name: "Bloemen", animation: "envelope" },
];

const CONTENTS = [
  "Een openingsanimatie, bijvoorbeeld een envelop die opengaat",
  "Jullie namen, de datum en een aftelklok",
  "Jullie verhaal, met foto's als jullie dat willen",
  "Het programma van de dag en de locatie",
  "De dresscode, met de kleuren erbij",
  "Eigen tekstblokken voor alles wat gasten moeten weten",
];

export function ExampleSection() {
  return (
    <section aria-labelledby="trouwkaart" className="mx-auto max-w-6xl px-6 py-24 lg:px-10 lg:py-32">
      <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <Eyebrow>Digitale trouwkaart</Eyebrow>
          <h2 id="trouwkaart" className={`mt-5 ${H2}`}>
            Zo ziet jullie digitale trouwkaart eruit
          </h2>
          <p className={LEAD}>
            Jullie digitale trouwkaart is een uitnodiging die gasten openen via een link, gewoon op hun telefoon. Jullie
            kiezen een thema en een kleurenpalet en bepalen zelf welke onderdelen erin staan:
          </p>
          <ul className="mt-6 space-y-3">
            {CONTENTS.map((c) => (
              <li key={c} className="flex gap-3 text-[0.95rem] leading-relaxed">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-sage text-forest">
                  <CheckIcon width={11} height={11} />
                </span>
                {c}
              </li>
            ))}
          </ul>
          <ButtonLink href="/themas">Bekijk alle trouwkaartthema&apos;s</ButtonLink>
          <div>
            <TextLink href="/digitale-trouwkaart">Zo maken jullie een digitale trouwkaart</TextLink>
          </div>
        </div>
        <InteractivePhone examples={PHONE_EXAMPLES} />
      </div>
    </section>
  );
}

const STEPS = [
  {
    title: "1. Maak jullie uitnodiging",
    text: "Kies een thema en vul jullie namen, de trouwdatum en de onderdelen van de dag in. Nodigen jullie daggasten en avondgasten uit? Dan krijgt elke groep een eigen versie. Bij de laatste stap, RSVP, kiezen jullie welke vragen gasten beantwoorden.",
  },
  {
    title: "2. Zet jullie gastenlijst klaar",
    text: "Voeg gasten toe of importeer ze uit een spreadsheet (CSV-bestand). Per gast bewaren jullie de contactgegevens, +1, dieetwensen en de groep.",
  },
  {
    title: "3. Verstuur en ontvang de RSVP's",
    text: "Jullie versturen de huwelijksuitnodiging zelf: via WhatsApp, e-mail of een link per groep. Gasten tikken op de RSVP-knop en hun antwoorden, ook op jullie eigen vragen, komen in jullie gastenlijst.",
  },
];

export function StepsSection() {
  return (
    <section aria-labelledby="stappen" className="border-y border-line/70 bg-paper px-6 py-24 lg:px-10 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <h2 id="stappen" className={`max-w-2xl ${H2}`}>
          In drie stappen van uitnodiging naar RSVP
        </h2>
        <p className={`max-w-2xl ${LEAD}`}>
          Jullie maken de online trouwuitnodiging, zetten de gastenlijst klaar en versturen de uitnodiging zelf. De reacties
          van gasten komen in dezelfde lijst binnen.
        </p>
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.title} data-card className="card p-7">
              <h3 className="font-serif text-2xl leading-tight font-medium">{s.title}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/70">{s.text}</p>
            </li>
          ))}
        </ol>
        <ButtonLink href="/zo-werkt-het">Lees hoe Proost Mee werkt</ButtonLink>
        <div>
          <TextLink href="/rsvp-bruiloft">Alles over RSVP voor jullie bruiloft</TextLink>
        </div>
      </div>
    </section>
  );
}

const EXTRAS = [
  {
    title: "Save the Date",
    text: "Stuur een vooraankondiging, zodat iedereen jullie trouwdatum alvast weet.",
  },
  {
    title: "After Wedding",
    text: "Stuur na de bruiloft nog een bericht aan jullie gasten, bijvoorbeeld om te bedanken en een paar foto's te delen.",
  },
];

export function ExtrasSection() {
  return (
    <section aria-labelledby="meer-momenten" className="mx-auto max-w-5xl px-6 pt-24 lg:pt-32">
      <h2 id="meer-momenten" className={`max-w-2xl ${H2}`}>
        Ook een Save the Date en After Wedding
      </h2>
      <p className={`max-w-2xl ${LEAD}`}>
        Hebben jullie de trouwuitnodiging gemaakt? Dan kunnen jullie ook een Save the Date en een After Wedding maken in
        hetzelfde thema. Jullie namen, trouwdatum en plaats worden overgenomen, en jullie vullen de pagina met eigen blokken.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {EXTRAS.map((e) => (
          <div key={e.title} data-card className="card p-7">
            <h3 className="font-serif text-2xl leading-tight font-medium">{e.title}</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/70">{e.text}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 max-w-2xl text-[0.95rem] leading-relaxed text-ink/75">
        Maken is gratis. Versturen doen jullie zelf, via WhatsApp, e-mail of een link per groep. Dat hoort bij de volledige
        versie van eenmalig {PRICE_LABEL}, samen met de trouwuitnodiging.
      </p>
      <TextLink href="/save-the-date">Meer over de save the date voor jullie bruiloft</TextLink>
    </section>
  );
}

const WISHES = [
  "Cadeaus met naam, beschrijving, prijs, link en afbeelding",
  "Gegevens ophalen uit een productlink, of zelf invullen",
  "Een eigen link, in hetzelfde thema als jullie uitnodiging",
  "Gasten vinken af wat ze geven; jullie zien niet wie",
];

export function WishlistSection() {
  return (
    <section aria-labelledby="wensenlijst" className="mx-auto max-w-6xl px-6 pt-24 lg:px-10 lg:pt-32">
      <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Eyebrow>Wensenlijst</Eyebrow>
          <h2 id="wensenlijst" className={`mt-5 scroll-mt-28 ${H2}`}>
            Een wensenlijst voor jullie bruiloft
          </h2>
          <p className={LEAD}>
            Zet de cadeaus die jullie graag krijgen op een online wensenlijst en deel die met jullie gasten. Zo koopt niemand
            iets dubbel en blijft het voor jullie een verrassing wie wat geeft.
          </p>
          <ul className="mt-6 space-y-3">
            {WISHES.map((c) => (
              <li key={c} className="flex gap-3 text-[0.95rem] leading-relaxed">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-sage text-forest">
                  <CheckIcon width={11} height={11} />
                </span>
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[0.95rem] leading-relaxed text-ink/75">
            Samenstellen is gratis. Delen met gasten hoort bij de volledige versie van eenmalig {PRICE_LABEL}.
          </p>
          <ButtonLink href="/wensenlijst-bruiloft">Meer over de wensenlijst</ButtonLink>
        </div>
        <div role="img" aria-label="Voorbeeld van een wensenlijst op een telefoon, met een braadpan en een afgevinkt cadeau">
          <PhoneFrame slugs={["creme-taupe"]} tone="olive" wishlist className="mx-auto w-full max-w-[18rem]" />
        </div>
      </div>
    </section>
  );
}

// Rekenvoorbeeld papier (prijspeil november 2026). Dit is vergelijkende reclame: controleer minstens elke januari.
// Drukken: gemiddeld €1 tot €3 per kaart (The Perfect Wedding). Porto: PostNL 20-50 gram, €3,04 vanaf 1 januari 2027.
const PAPER_COSTS = (
  <>
    <span className="block">Drukken: ongeveer €100 tot €300</span>
    <span className="mt-1 block">Versturen met PostNL (tarief vanaf 1 januari 2027): €304</span>
    <span className="mt-1 block text-[0.9em]">Voorbeeld met 100 kaarten*</span>
  </>
);

const SOURCE_LINK = "underline underline-offset-2";

const COMPARISON: [string, ReactNode, ReactNode][] = [
  [
    "Kosten",
    `Gratis maken. Versturen kost eenmalig ${PRICE_LABEL}, niet per gast.`,
    PAPER_COSTS,
  ],
  ["Versturen", "Zelf, via WhatsApp, e-mail of een link per groep.", "Per post of persoonlijk afgeven. Eerst adressen verzamelen."],
  [
    "Iets wijzigen",
    "Passen jullie iets aan, dan zien gasten via dezelfde link de nieuwe versie.",
    "Na het drukken is een nieuwe kaart of een los bericht nodig.",
  ],
  [
    "Reacties bijhouden",
    "Gasten reageren op de uitnodiging. Het antwoord staat in jullie gastenlijst, met +1, dieetwens en de antwoorden op jullie eigen vragen.",
    "Zelf een lijst bijhouden, dit vaak aanpassen en alles handmatig doorvoeren. Veel werk en foutgevoelig.",
  ],
];

export function ComparisonSection() {
  return (
    <section aria-labelledby="vergelijking" className="mx-auto max-w-5xl px-6 py-24 lg:py-32">
      <h2 id="vergelijking" className={`max-w-2xl scroll-mt-28 ${H2}`}>
        Digitaal of papieren trouwkaarten?
      </h2>
      <p className={`max-w-2xl ${LEAD}`}>
        Papieren trouwkaarten zijn klassiek, mooi en horen bij de traditie, maar met een digitale trouwkaart regelen
        jullie veel makkelijker. Jullie betalen niet per kaart en ook geen porto, en versturen de uitnodiging zelf via
        WhatsApp, e-mail of een link. Verandert er iets, dan hoeft er niets opnieuw gedrukt te worden: gasten zien via
        dezelfde link de nieuwe versie. Ze reageren online, en in jullie gastenlijst zien jullie wie er komt, met +1 en
        dieetwensen.
      </p>
      <div className="mt-10 overflow-hidden rounded-[1.25rem] border border-line bg-paper">
        <table className="w-full table-fixed text-left text-[0.8rem] leading-relaxed sm:text-[0.95rem]">
          <caption className="sr-only">Vergelijking van een digitale uitnodiging met Proost Mee en papieren trouwkaarten</caption>
          <thead className="bg-sage/70">
            <tr>
              <th scope="col" className="w-[26%] p-3 sm:p-4">
                <span className="sr-only">Onderdeel</span>
              </th>
              <th scope="col" className="p-3 align-bottom font-semibold text-forest sm:p-4">
                Digitaal met Proost Mee
              </th>
              <th scope="col" className="p-3 align-bottom font-semibold sm:p-4">
                Papieren trouwkaarten
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {COMPARISON.map(([what, digital, paper]) => (
              <tr key={what} className="align-top">
                <th scope="row" className="p-3 font-semibold break-words hyphens-auto sm:p-4">
                  {what}
                </th>
                <td className="p-3 sm:p-4">{digital}</td>
                <td className="p-3 text-ink/70 sm:p-4">{paper}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink/60">
        * Schatting. Drukken: gemiddeld €1 tot €3 per kaart volgens{" "}
        <a
          href="https://www.theperfectwedding.nl/artikelen/2065/wat-kosten-trouwkaarten"
          target="_blank"
          rel="nofollow noopener noreferrer"
          className={SOURCE_LINK}
        >
          The Perfect Wedding
        </a>
        ; ontwerp op maat, luxe afwerking en enveloppen kunnen extra kosten. Porto: 100 × €3,04,{" "}
        <a
          href="https://www.postnl.nl/api/assets/blt43aa441bfc1e29f2/bltbbf1c4a1222d298d/tarievenboekje-januari-2027.pdf"
          target="_blank"
          rel="nofollow noopener noreferrer"
          className={SOURCE_LINK}
        >
          PostNL-tarief vanaf 1 januari 2027
        </a>
        .
      </p>
    </section>
  );
}

const PLANS = [
  {
    name: "Gratis uitproberen",
    price: "€0",
    note: "Zonder betaalgegevens",
    items: ["Uitnodiging ontwerpen met thema en openingsanimatie", "Gastenlijst opbouwen en importeren", "Wensenlijst samenstellen", "To-do lijst met deadlines"],
  },
  {
    name: "Volledige versie",
    price: PRICE_LABEL,
    note: "Eenmalig, geen abonnement",
    items: [
      "Alles uit de gratis versie",
      "Persoonlijke uitnodiging naar al jullie gasten sturen",
      "Versturen via WhatsApp, e-mail of een link per groep",
      "Gasten reageren online en jullie zien wie er komt",
      "Wensenlijst delen, waarop gasten cadeaus afvinken",
    ],
  },
];

export function PriceSection() {
  return (
    <section aria-labelledby="kosten" className="bg-sage/60 px-6 py-24 lg:py-32">
      <div className="mx-auto max-w-4xl">
        <h2 id="kosten" className={H2}>
          Wat kost Proost Mee?
        </h2>
        <p className={`max-w-2xl ${LEAD}`}>
          Proost Mee kost eenmalig {PRICE_LABEL} als jullie de uitnodiging gaan versturen. Er is geen abonnement.
          Ontwerpen en de gastenlijst voorbereiden is gratis.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {PLANS.map((p) => (
            <div key={p.name} data-card className="card p-8">
              <h3 className="font-serif text-2xl font-medium">{p.name}</h3>
              <p className="mt-3 font-serif text-5xl leading-none font-medium">{p.price}</p>
              <p className="mt-2 text-sm text-ink/65">{p.note}</p>
              <ul className="mt-6 space-y-3 text-[0.95rem]">
                {p.items.map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-sage text-forest">
                      <CheckIcon width={11} height={11} />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <TextLink href="/prijzen">Bekijk de prijzen en wat erbij zit</TextLink>
      </div>
    </section>
  );
}

const FAQ: { q: string; a: React.ReactNode }[] = [
  {
    q: "Kunnen we de bruiloftsuitnodiging via WhatsApp versturen?",
    a: "Ja. Bij elke gast met een telefoonnummer staat een WhatsApp-knop. Die opent een kant-en-klaar bericht met de naam en de persoonlijke link, dat jullie vanaf jullie eigen nummer versturen. Versturen kan ook via jullie eigen e-mail of met een link per groep, en hoort bij de volledige versie.",
  },
  {
    q: "Hebben gasten een app of account nodig?",
    a: "Nee. Gasten tikken op de link en de uitnodiging opent in de browser van hun telefoon of computer. Daar reageren ze ook, zonder in te loggen.",
  },
  {
    q: "Hoe reageren gasten op de uitnodiging?",
    a: "Gasten tikken op de RSVP-knop in de uitnodiging en kiezen of ze komen. Hebben jullie een +1 bij hun naam gezet, dan geven ze aan of die meekomt. Ze kunnen ook dieetwensen invullen en de vragen beantwoorden die jullie zelf hebben ingesteld. Via een persoonlijke link kunnen ze hun antwoord later aanpassen. Via een groepslink typen ze eerst hun voor- en achternaam, zoals op jullie gastenlijst.",
  },
  {
    q: "Kunnen we zelf vragen aan gasten stellen bij de RSVP?",
    a: "Ja. In de stap RSVP van de uitnodiging staan de vragen die gasten invullen. De naam en of de gast komt staan er altijd in, de dieetwensen staan er standaard in en kunnen eraf. Daarnaast kiezen jullie uit voorbeeldvragen, zoals vervoer, overnachting, een muziekwens, een tip voor het bruidspaar of een herinnering. Of jullie bedenken zelf een vraag, als kort of lang antwoord, keuzevraag of ja/nee, eventueel verplicht. In het voorbeeld ernaast zien jullie meteen hoe het formulier eruitziet.",
  },
  {
    q: "Kunnen daggasten en avondgasten een andere uitnodiging krijgen?",
    a: "Ja. Elke groep uit jullie gastenlijst kan een eigen uitnodiging krijgen. De onderdelen, zoals het programma en de teksten, verschillen per groep. Thema, kleuren, openingsanimatie en de algemene gegevens van jullie bruiloft blijven gelijk.",
  },
  {
    q: "Hoe houden we RSVP's, dieetwensen en een +1 bij?",
    a: "In de gastenlijst staat per gast de naam, de contactgegevens, een eventuele +1, de dieetwens, de groep en de antwoorden op jullie eigen vragen. Reacties van gasten komen daar automatisch bij, en jullie kunnen de status ook zelf aanpassen. Jullie filteren de lijst bijvoorbeeld op dieetwens of een gekozen antwoord, en downloaden alle gegevens als CSV-bestand, met de gekozen filters. Het overzicht telt de aantallen op.",
  },
  {
    q: "Kunnen we ook een cadeaulijst voor de bruiloft delen?",
    a: "Ja. Jullie kunnen de wensenlijst meteen samenstellen. Om hem te delen maken jullie eerst de trouwuitnodiging: de lijst krijgt hetzelfde thema en een eigen link. Gasten vinken met hun e-mailadres af welk cadeau ze geven. Jullie zien dat een cadeau is afgevinkt, niet door wie. Delen hoort bij de volledige versie.",
  },
  {
    q: "Is Proost Mee gratis?",
    a: `Uitproberen is gratis: jullie ontwerpen de uitnodiging, bouwen de gastenlijst op, stellen de wensenlijst samen en gebruiken de to-do lijst. Versturen en delen kan met de volledige versie. Die kost eenmalig ${PRICE_LABEL}, zonder abonnement.`,
  },
  {
    q: "Wat gebeurt er met de gegevens van onze gasten?",
    a: (
      <>
        Jullie gastgegevens gebruiken we niet voor reclame en verkopen we niet door. We bewaren ze uiterlijk 12 maanden
        na de ingevulde trouwdatum en daarna verwijderen of anonimiseren we ze. Alles staat in onze{" "}
        <Link href="/privacy" className="font-medium text-forest underline underline-offset-4">
          privacyverklaring
        </Link>
        .
      </>
    ),
  },
  {
    q: "Wie zit er achter Proost Mee?",
    a: "Proost Mee is een dienst van Studio Sowieso. Onze bedrijfsgegevens en ons e-mailadres staan onderaan elke pagina.",
  },
];

export function FaqSection() {
  return (
    <section aria-labelledby="vragen" className="mx-auto max-w-2xl px-6 py-24 lg:py-32">
      <p className="eyebrow flex items-center gap-2 text-clay">
        Goed om te weten <Sparkle width={9} height={9} />
      </p>
      <h2 id="vragen" className={`mt-5 ${H2}`}>
        Veelgestelde vragen
      </h2>
      <div className="mt-8 divide-y divide-line border-y border-line">
        {FAQ.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer items-center justify-between gap-4">
              <h3 className="font-serif text-2xl leading-snug font-medium">{f.q}</h3>
              <ChevronDownIcon width={20} height={20} className="shrink-0 text-clay transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 leading-relaxed text-ink/75">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
