import Link from "next/link";
import { CheckIcon, ChevronDownIcon } from "@/components/icons";
import { CtaBand, PageIntro } from "@/components/landing/bits";
import { MarketingShell } from "@/components/landing/marketing-shell";
import { PRICE_LABEL } from "@/lib/stripe";
import { publicPageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { breadcrumb } from "@/lib/structured-data";

export const metadata = publicPageMetadata({
  path: "/prijzen",
  title: `Prijs digitale trouwuitnodiging: eenmalig ${PRICE_LABEL} | Proost Mee`,
  description: `Gratis ontwerpen en jullie gastenlijst opbouwen. Jullie betalen pas als jullie gaan versturen: eenmalig ${PRICE_LABEL}, geen abonnement. Ook voor Save the Date.`,
});

const FREE = [
  "Jullie uitnodiging ontwerpen met thema en openingsanimatie",
  "Jullie gastenlijst opbouwen en importeren",
  "Een wensenlijst met cadeaus samenstellen",
  "Een to-do lijst met deadlines",
];

const FULL = [
  "Alles uit de testomgeving",
  "Verstuur de persoonlijke uitnodiging aan al jullie gasten",
  "Via WhatsApp, e-mail of een link per groep",
  "RSVP's komen automatisch binnen",
  "Jullie wensenlijst delen; gasten vinken cadeaus af",
];

const FAQ = [
  {
    q: "Is het een abonnement?",
    a: `Nee. Jullie betalen eenmalig ${PRICE_LABEL} voor de volledige versie.`,
  },
  {
    q: "Kan ik eerst uitproberen?",
    a: "Ja, gratis en zonder betaalgegevens. In de testomgeving ontwerpen jullie de uitnodiging, bouwen jullie de gastenlijst op, stellen jullie de wensenlijst samen en houden jullie de to-do's bij. Dat zijn niet alle functies: om uitnodigingen te versturen, RSVP's te ontvangen en de wensenlijst te delen hebben jullie de volledige versie nodig.",
  },
  {
    q: "Zit de wensenlijst bij de prijs?",
    a: "Ja. Samenstellen kan gratis, nadat jullie de trouwuitnodiging hebben gemaakt. Delen met gasten hoort bij de volledige versie, zonder extra kosten.",
  },
  {
    q: "Hoe betaal ik?",
    a: "Veilig via Stripe, onder andere met iDEAL en creditcard.",
  },
];

function Check({ light = false }: { light?: boolean }) {
  return (
    <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${light ? "bg-paper/15 text-paper" : "bg-sage text-forest"}`}>
      <CheckIcon width={13} height={13} />
    </span>
  );
}

export default function PrijzenPage() {
  return (
    <MarketingShell>
      <JsonLd data={breadcrumb("Prijzen", "/prijzen")} />
      <PageIntro eyebrow="Prijzen" title="Begin gratis, betaal pas als jullie gaan versturen">
        De prijs van Proost Mee is eenmalig {PRICE_LABEL}, zonder abonnement. In de gratis testomgeving ontwerpen jullie de
        uitnodiging, bouwen jullie de gastenlijst op en houden jullie de to-do&apos;s bij. Dat is niet de volledige versie: versturen,
        RSVP&apos;s ontvangen en de wensenlijst delen horen daar bij. Pas dan betalen jullie.
      </PageIntro>

      <section className="mx-auto max-w-6xl px-6 pb-28 lg:px-10 lg:pb-40">
        <div className="grid gap-5 md:grid-cols-2">
          <article data-card className="card flex flex-col p-8 sm:p-10">
            <h2 className="font-serif text-3xl font-medium">Testomgeving</h2>
            <p className="mt-4 font-serif text-5xl leading-none font-medium">Gratis</p>
            <p className="mt-2 text-sm text-ink/65">Zonder betaalgegevens</p>
            <ul className="mt-8 flex-1 space-y-3.5 text-[0.95rem]">
              {FREE.map((t) => (
                <li key={t} className="flex gap-3">
                  <Check />
                  {t}
                </li>
              ))}
            </ul>
            <Link
              href="/account-aanmaken"
              className="mt-10 inline-flex w-full items-center justify-center rounded-full border border-forest/30 px-6 py-3.5 font-medium text-forest transition hover:bg-sage/60"
            >
              Gratis beginnen
            </Link>
          </article>

          <article data-card className="flex flex-col rounded-[1.25rem] bg-forest p-8 text-paper sm:p-10">
            <h2 className="font-serif text-3xl font-medium">Volledige versie</h2>
            <p className="mt-4 font-serif text-5xl leading-none font-medium">{PRICE_LABEL}</p>
            <p className="mt-2 text-sm text-paper/70">Eenmalig, geen abonnement</p>
            <ul className="mt-8 flex-1 space-y-3.5 text-[0.95rem]">
              {FULL.map((t) => (
                <li key={t} className="flex gap-3">
                  <Check light />
                  {t}
                </li>
              ))}
            </ul>
            <Link
              href="/account-aanmaken"
              className="mt-10 inline-flex w-full items-center justify-center rounded-full bg-paper px-6 py-3.5 font-medium text-forest transition hover:bg-blush"
            >
              Aan de slag
            </Link>
            <p className="mt-4 text-center text-xs text-paper/60">Jullie kiezen de volledige versie pas als jullie gaan versturen.</p>
          </article>
        </div>

        <div className="mx-auto mt-24 max-w-2xl">
          <h2 data-split className="font-serif text-4xl leading-[1.06] font-medium sm:text-5xl">
            Veelgestelde vragen
          </h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex items-center justify-between gap-4 font-serif text-2xl font-medium">
                  {f.q}
                  <ChevronDownIcon width={20} height={20} className="shrink-0 text-clay transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 max-w-lg leading-relaxed text-ink/70">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Probeer het gratis" text="Maak een gratis account aan en ontwerp jullie uitnodiging in de testomgeving. Versturen en betalen kan later." />
    </MarketingShell>
  );
}
