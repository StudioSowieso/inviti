import Link from "next/link";
import { CtaBand } from "@/components/landing/bits";
import { MarketingShell } from "@/components/landing/marketing-shell";
import { PhoneFrame } from "@/components/landing/phone";
import {
  Cards,
  CheckList,
  ExampleTexts,
  Faq,
  H3,
  INLINE_LINK,
  RelatedPages,
  Section,
  SeoHero,
  TEXT,
  Toc,
} from "@/components/landing/seo-page";
import { JsonLd } from "@/components/json-ld";
import { publicPageMetadata } from "@/lib/seo";
import { PRICE_LABEL } from "@/lib/stripe";
import { seoPageStructuredData } from "@/lib/structured-data";

// Zoekterm: "save the date bruiloft / maken" (ook: betekenis, tekst, wanneer versturen, digitaal).
// Versturen: de gebruiker stuurt zelf, met een eigen link per gast of per groep (WhatsApp, eigen mail of kopiëren).
// Net als bij de uitnodiging hoort dat bij de volledige versie.

const SENDING_NOTE = `Maken is gratis. Versturen hoort bij de volledige versie: eenmalig ${PRICE_LABEL}, samen met de trouwuitnodiging.`;

const PAGE = {
  path: "/save-the-date",
  name: "Save the date",
  title: "Save the date bruiloft maken: tips en teksten | Proost Mee",
  description:
    "Wanneer sturen jullie een save the date en wat zetten jullie erop? Met voorbeeldteksten. Maak een digitale save the date en verstuur hem via WhatsApp of mail.",
};

export const metadata = publicPageMetadata(PAGE);

const FAQ = [
  {
    q: "Wat betekent save the date?",
    a: "Save the date is Engels voor ‘houd deze datum vrij’. Bij een bruiloft is het een korte vooraankondiging: jullie laten weten wanneer jullie trouwen, zodat gasten de dag alvast vrijhouden. De echte uitnodiging volgt later.",
  },
  {
    q: "Is het save the date of safe the date?",
    a: "Het is save the date, met een v. Het Engelse werkwoord ‘to save’ betekent hier bewaren of vrijhouden. ‘Safe’ betekent veilig en is dus niet goed.",
  },
  {
    q: "Is een save the date hetzelfde als een uitnodiging?",
    a: "Nee. Een save the date vertelt vooral wanneer jullie trouwen. De trouwuitnodiging komt later en bevat alle details, zoals het programma, de locatie en hoe gasten reageren.",
  },
  {
    q: "Wie krijgt een save the date?",
    a: "Stuur hem alleen naar mensen die jullie zeker gaan uitnodigen. Wie een save the date krijgt, rekent op een uitnodiging. Twijfelen jullie nog over iemand, wacht dan met die persoon.",
  },
  {
    q: "Moeten gasten op een save the date reageren?",
    a: "Dat hoeft niet. Gasten hoeven alleen de datum vrij te houden. Het reageren (RSVP) hoort bij de trouwuitnodiging die later komt.",
  },
  {
    q: "Kunnen we de save the date via Proost Mee versturen?",
    a: `Ja. Jullie versturen hem zelf: via WhatsApp, met jullie eigen e-mail of door een link te kopiëren. Elke gast heeft een eigen link en er is ook een link per groep. Versturen hoort bij de volledige versie van eenmalig ${PRICE_LABEL}.`,
  },
];

const CONTENTS = [
  "Jullie namen",
  "De trouwdatum",
  "De plaats of het land, als jullie die al weten",
  "Dat de uitnodiging later volgt",
  "Bij een bruiloft ver weg: tips over reizen en overnachten",
];

const TEXTS = [
  {
    title: "Klassiek",
    text: "Save the date\n\nOp zaterdag 12 juni gaan wij trouwen. Houd deze dag alvast vrij.\n\nDe uitnodiging volgt.\nEmma & Finn",
  },
  {
    title: "Luchtig",
    text: "Pak je agenda!\n\n12 juni zeggen wij ja, en daar willen we jou bij hebben. Meer nieuws volgt snel.\n\nLiefs, Emma & Finn",
  },
  {
    title: "Grappig",
    text: "Eindelijk: er komt een feest.\n\nZet 12 juni in je agenda en plan die dag niets anders. Ook geen klusjes.\n\nEmma & Finn",
  },
  {
    title: "Bruiloft in het buitenland",
    text: "Wij trouwen op 12 juni in Italië!\n\nHoud de datum vrij en wacht niet te lang met je reis. Informatie over overnachten volgt.\n\nEmma & Finn",
  },
  {
    title: "Kort appje",
    text: "Save the date: 12 juni gaan wij trouwen! Uitnodiging volgt. Liefs, Emma & Finn",
  },
  {
    title: "In het Engels",
    text: "Save the date\n\nEmma & Finn are getting married on 12 June.\n\nInvitation to follow.",
  },
];

const STEPS = [
  {
    title: "1. Maak eerst de trouwuitnodiging",
    text: "Kies een thema en vul jullie namen, datum en plaats in. Alles hoeft nog niet af te zijn: jullie kunnen de uitnodiging later aanpassen.",
  },
  {
    title: "2. Open de Save the Date",
    text: "Ga naar ‘Uitnodiging maken’ en kies ‘Save the Date’. Het thema, de kleuren en jullie gegevens staan er al in.",
  },
  {
    title: "3. Kies de blokken",
    text: "Standaard staan de datum, een aftelklok en het bericht ‘Uitnodiging volgt’ klaar. Verhaal, locatie, programma, dresscode, tekst en afbeeldingen kunnen jullie toevoegen.",
  },
  {
    title: "4. Verstuur hem",
    text: "Sla de pagina op en ga naar ‘Versturen’. Stuur per gast een WhatsApp of mail, of deel een link per groep. Wat jullie hebben verstuurd, vinken jullie zelf af.",
  },
];

export default function SaveTheDatePage() {
  return (
    <MarketingShell>
      <JsonLd data={seoPageStructuredData({ ...PAGE, faq: FAQ })} />

      <SeoHero
        crumb={PAGE.name}
        eyebrow="Vooraankondiging"
        title="Save the date voor jullie bruiloft maken"
        intro="Met een save the date laten jullie vroeg weten wanneer jullie trouwen, zodat gasten die dag vrijhouden. Hieronder lezen jullie wanneer jullie hem sturen en wat erop staat, met voorbeeldteksten die jullie kunnen overnemen."
        primary={{ href: "/account-aanmaken", label: "Maak jullie Save the Date" }}
        secondary={{ href: "#teksten", label: "Bekijk voorbeeldteksten" }}
        note={SENDING_NOTE}
        visual={
          <div role="img" aria-label="Voorbeeld van een digitale save the date voor een bruiloft op een telefoon">
            <PhoneFrame slugs={["leaf"]} kind="save_the_date" className="mx-auto w-full max-w-[17rem]" />
          </div>
        }
      />

      <Toc
        items={[
          { id: "betekenis", label: "Betekenis" },
          { id: "wanneer", label: "Wanneer sturen" },
          { id: "wat-erop", label: "Wat zetten jullie erop" },
          { id: "teksten", label: "Teksten" },
          { id: "digitaal", label: "Digitaal maken" },
          { id: "vragen", label: "Vragen" },
        ]}
      />

      <Section id="betekenis" title="Wat is een save the date?">
        <p className={TEXT}>
          Een save the date is een korte aankondiging van jullie trouwdatum, ruim voordat de uitnodiging komt. Letterlijk
          betekent het ‘houd deze datum vrij’. Gasten kunnen zo op tijd rekening houden met vakantie, werk en andere
          plannen.
        </p>
        <p className={TEXT}>
          Een save the date is niet verplicht. Hij is vooral handig als jullie in een vakantieperiode of rond feestdagen
          trouwen, als gasten ver moeten reizen, of als de uitnodiging nog lang niet klaar is.
        </p>
      </Section>

      <Section id="wanneer" title="Wanneer versturen jullie een save the date?" tone="paper">
        <p className={TEXT}>
          Meestal zo&apos;n zes tot twaalf maanden voor de bruiloft. Het is een richtlijn, geen regel. Stuur hem zodra de
          datum zeker is, het liefst nadat de trouwlocatie is vastgelegd.
        </p>
        <div className="mt-8 overflow-hidden rounded-[1.25rem] border border-line bg-cream">
          <table className="w-full table-fixed text-left text-[0.9rem] leading-relaxed sm:text-[0.95rem]">
            <caption className="sr-only">Richtlijn voor het moment waarop jullie een save the date versturen</caption>
            <thead className="bg-sage/70">
              <tr>
                <th scope="col" className="w-1/2 p-3 sm:p-4">
                  Jullie situatie
                </th>
                <th scope="col" className="p-3 sm:p-4">
                  Handig moment
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr className="align-top">
                <th scope="row" className="p-3 font-semibold sm:p-4">
                  Bruiloft in Nederland, rustige periode
                </th>
                <td className="p-3 sm:p-4">Ongeveer 6 tot 8 maanden van tevoren</td>
              </tr>
              <tr className="align-top">
                <th scope="row" className="p-3 font-semibold sm:p-4">
                  Zomervakantie of rond feestdagen
                </th>
                <td className="p-3 sm:p-4">Ongeveer 9 tot 12 maanden van tevoren</td>
              </tr>
              <tr className="align-top">
                <th scope="row" className="p-3 font-semibold sm:p-4">
                  Bruiloft in het buitenland
                </th>
                <td className="p-3 sm:p-4">Ongeveer een jaar van tevoren</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className={TEXT}>
          De{" "}
          <Link href="/digitale-trouwkaart" className={INLINE_LINK}>
            digitale trouwkaart
          </Link>{" "}
          met alle details volgt later, vaak ongeveer twee tot drie maanden voor de dag zelf.
        </p>
      </Section>

      <Section id="wat-erop" title="Wat zetten jullie op een save the date?">
        <p className={TEXT}>Houd het kort. Dit is genoeg:</p>
        <CheckList items={CONTENTS} />
        <p className={TEXT}>
          Het programma, de dresscode en de reactiedatum kunnen wachten tot de uitnodiging. Is er iets dat gasten nu al
          moeten weten, zoals een trouwerij zonder kinderen, dan kunnen jullie dat er wel bij zetten.
        </p>
      </Section>

      <Section id="teksten" title="Save the date teksten: 6 voorbeelden" tone="paper" wide>
        <p className={`max-w-2xl ${TEXT}`}>
          Kies de toon die bij jullie past en vervang de namen en de datum. Combineren mag natuurlijk ook.
        </p>
        <ExampleTexts items={TEXTS} />
      </Section>

      <Section id="digitaal" title="Een digitale save the date in dezelfde stijl als jullie uitnodiging" wide>
        <p className={`max-w-2xl ${TEXT}`}>
          Een save the date kaart hoeft niet van papier te zijn. In Proost Mee hoort de Save the Date bij jullie
          trouwuitnodiging. Hij krijgt automatisch hetzelfde thema, dezelfde
          kleuren en dezelfde gegevens, zodat alles bij elkaar past. Er is geen openingsanimatie en geen RSVP: gasten zien
          meteen de datum.
        </p>
        <Cards items={STEPS} columns={2} />
        <h3 className={`mt-12 ${H3}`}>Een save the date via WhatsApp versturen</h3>
        <p className={`max-w-2xl ${TEXT}`}>
          In Proost Mee staat per gast een WhatsApp-knop klaar als jullie een telefoonnummer hebben ingevuld. Het bericht met de
          naam en de eigen link is al ingevuld; jullie kunnen de tekst aanpassen. Jullie versturen het vanaf jullie eigen telefoon. Die
          link toont alleen de Save the Date, niet jullie trouwuitnodiging.
        </p>
        <p className={`max-w-2xl ${TEXT}`}>{SENDING_NOTE}</p>
      </Section>

      <Faq items={FAQ} title="Veelgestelde vragen over de save the date" />

      <RelatedPages
        items={[
          { href: "/digitale-trouwkaart", title: "Digitale trouwkaart maken", text: "Wat erop staat, hoe jullie hem maken en hoe jullie hem versturen." },
          { href: "/rsvp-bruiloft", title: "RSVP voor jullie bruiloft", text: "Wat RSVP betekent, voorbeeldteksten en online reacties ontvangen." },
          { href: "/themas", title: "Trouwkaartthema’s bekijken", text: "Kies de stijl voor jullie uitnodiging en Save the Date." },
        ]}
      />

      <CtaBand
        title="Begin met jullie trouwdatum"
        text="Kies een thema, maak jullie trouwuitnodiging en daarna de Save the Date in dezelfde stijl."
        note={SENDING_NOTE}
      />
    </MarketingShell>
  );
}
