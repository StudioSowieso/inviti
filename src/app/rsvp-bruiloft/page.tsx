import Link from "next/link";
import { CtaBand } from "@/components/landing/bits";
import { MarketingShell } from "@/components/landing/marketing-shell";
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
import { ResponsesMock, RsvpFormMock } from "@/components/landing/seo-mocks";
import { JsonLd } from "@/components/json-ld";
import { publicPageMetadata } from "@/lib/seo";
import { PRICE_LABEL } from "@/lib/stripe";
import { seoPageStructuredData } from "@/lib/structured-data";

// Zoekterm: "rsvp bruiloft" (ook: rsvp betekenis, rsvp trouwkaart, rsvp voorbeeld, online rsvp).
// Zet hier alleen wat de app echt kan. Er is nu geen reactiedeadline in de app en geen e-mailmelding. Wel kunnen jullie zelf instellen welke vragen gasten invullen.

const PAGE = {
  path: "/rsvp-bruiloft",
  name: "RSVP bruiloft",
  title: "RSVP bruiloft: betekenis en voorbeeldteksten | Proost Mee",
  description:
    "Wat betekent RSVP op een trouwuitnodiging, welke reactiedatum kiezen jullie en wat vragen jullie? Met voorbeeldteksten, en zo reageren jullie gasten online.",
};

export const metadata = publicPageMetadata(PAGE);

const FAQ = [
  {
    q: "Waar staat de afkorting RSVP voor?",
    a: "RSVP staat voor het Franse ‘répondez s’il vous plaît’. In het Nederlands betekent dat: reageer alstublieft. De uitnodiger wil graag weten of je komt.",
  },
  {
    q: "Moet je ook reageren als je niet komt?",
    a: "Ja. Met RSVP vraagt het bruidspaar om een reactie, ook als je niet kunt komen. Zo weten ze zeker dat de uitnodiging is aangekomen en kloppen de aantallen.",
  },
  {
    q: "Kunnen gasten online reageren zonder account?",
    a: "Ja. Bij Proost Mee tikken gasten op de RSVP-knop in de uitnodiging en vullen ze hun antwoord in. Een app of account is niet nodig.",
  },
  {
    q: "Kan een gast het antwoord later aanpassen?",
    a: "Via de persoonlijke link wel. Via een groepslink kan een gast een antwoord dat al is gegeven niet overschrijven; daarvoor neemt de gast contact met jullie op. Jullie kunnen de status in de gastenlijst zelf aanpassen.",
  },
  {
    q: "Kunnen we eigen vragen aan gasten stellen?",
    a: "Ja. In de stap RSVP van de uitnodiging kiezen jullie welke vragen gasten invullen. De naam en of de gast komt staan er altijd in. De dieetwensen staan er standaard in en kunnen eraf. Jullie kiezen uit voorbeeldvragen of maken zelf een vraag, als kort of lang antwoord, keuzevraag of ja/nee. Een vraag kan verplicht zijn. Er passen maximaal 12 vragen in.",
  },
  {
    q: "Waar komen de antwoorden op eigen vragen terecht?",
    a: "In de gastenlijst, bij de gast zelf. Jullie filteren de lijst op een vraag, bijvoorbeeld alle gasten die met de auto komen of een overnachting nodig hebben. Exporteren als CSV-bestand neemt alle gegevens en antwoorden mee, met de filters die jullie hebben gekozen.",
  },
  {
    q: "Krijgen we een e-mail bij elke reactie?",
    a: "Nee, op dit moment stuurt Proost Mee geen e-mailmelding. Nieuwe reacties zien jullie op het dashboard en in de gastenlijst.",
  },
  {
    q: "Kunnen we in Proost Mee een uiterste reactiedatum instellen?",
    a: "Er is nu geen instelling die het reageren na een bepaalde datum afsluit. Zet de reactiedatum daarom als tekst in de uitnodiging, bijvoorbeeld in een tekstblok.",
  },
  {
    q: "Wat kost online RSVP bij Proost Mee?",
    a: `De uitnodiging en gastenlijst voorbereiden is gratis. Uitnodigingen versturen en online reacties ontvangen zit in de volledige versie. Die kost eenmalig ${PRICE_LABEL}, zonder abonnement.`,
  },
];

const ASK = [
  {
    title: "Kom je wel of niet?",
    text: "Vraag om een duidelijk ja of nee. ‘Misschien’ helpt jullie niet bij het tellen.",
  },
  {
    title: "Komt er iemand mee?",
    text: "Maak duidelijk voor wie de uitnodiging is. Mag een gast iemand meenemen, zeg dat er dan bij.",
  },
  {
    title: "Dieetwensen en allergieën",
    text: "Handig om door te geven aan de locatie of cateraar, bijvoorbeeld vegetarisch of een notenallergie.",
  },
  {
    title: "Vervoer en overnachting",
    text: "Handig bij een locatie ver van huis of zonder veel parkeerplek: ‘Met welk vervoer komen jullie?’ en ‘Is een overnachting nodig?’.",
  },
  {
    title: "Muziek, tips en herinneringen",
    text: "Vraag naar een nummer voor de feestavond, een tip voor het bruidspaar of een herinnering of anekdote die jullie kunnen gebruiken in een speech of filmpje.",
  },
  {
    title: "Voor welke datum?",
    text: "Zet er een duidelijke uiterste reactiedatum bij. Zonder datum wachten veel gasten te lang.",
  },
];

const TEXTS = [
  {
    title: "Klassiek",
    text: "Wij horen graag voor 1 mei of je erbij bent.\n\nRSVP via de knop in deze uitnodiging.",
  },
  {
    title: "Luchtig",
    text: "Kom je met ons proosten?\n\nLaat het ons voor 1 mei weten, dan weten we hoeveel glazen we klaar moeten zetten.",
  },
  {
    title: "Met dieetwensen",
    text: "Laat uiterlijk 1 mei weten of je komt.\n\nEet je iets niet of heb je een allergie? Vul het meteen even in.",
  },
  {
    title: "Herinnering",
    text: "Hoi! We maken de aantallen voor onze bruiloft compleet en hebben jouw reactie nog niet. Wil je voor vrijdag laten weten of je komt? Dank je wel!",
  },
];

const GUEST_STEPS = [
  "De gast opent de uitnodiging via de link, zonder app of account.",
  "Een tik op de RSVP-knop opent het formulier in de stijl van jullie uitnodiging.",
  "De gast kiest ‘Ja, ik kom’ of ‘Nee, helaas’.",
  "Hebben jullie een +1 bij de naam gezet, dan geeft de gast aan of die meekomt.",
  "Wie komt, beantwoordt de vragen die jullie hebben ingesteld, zoals dieetwensen of vervoer. Verplichte vragen moeten ingevuld zijn.",
];

const SETUP_STEPS = [
  "Voor- en achternaam en ‘Kom je wel of niet?’ staan er altijd in en kunnen niet worden verwijderd.",
  "Dieetwensen staan er standaard in. Willen jullie die niet vragen, dan halen jullie de vraag weg.",
  "Sleep een voorbeeldvraag naar de lijst, zoals vervoer, overnachting, een nummer voor de feestavond, een tip voor het bruidspaar of een herinnering.",
  "Of maak zelf een vraag: een kort antwoord, een lang antwoord, een keuze uit jullie eigen opties, of ja of nee.",
  "Zet een vraag op verplicht als jullie het antwoord echt nodig hebben, en sleep de vragen in de volgorde die jullie willen.",
];

const COUPLE_FEATURES = [
  "Per gast de status: Aanwezig, Afgemeld of Geen reactie",
  "Dieetwensen, de +1 bij de naam van de gast en de antwoorden op jullie eigen vragen",
  "Op het dashboard de laatste reacties en het verwachte aantal personen",
  "De gastenlijst filteren, bijvoorbeeld op status, groep, dieetwens of een gekozen antwoord",
  "De lijst met alle gegevens en antwoorden downloaden als CSV-bestand, met de filters die jullie hebben gekozen. Handig voor de locatie of cateraar",
  "Zelf een status aanpassen, bijvoorbeeld als iemand jullie belt",
];

export default function RsvpBruiloftPage() {
  return (
    <MarketingShell>
      <JsonLd data={seoPageStructuredData({ ...PAGE, faq: FAQ })} />

      <SeoHero
        crumb={PAGE.name}
        eyebrow="Reacties van gasten"
        title="RSVP voor jullie bruiloft"
        intro="RSVP betekent ‘reageer alstublieft’. Op een trouwuitnodiging vragen jullie daarmee of een gast komt. Met online RSVP antwoorden gasten direct in de uitnodiging en komt het antwoord meteen in jullie gastenlijst."
        primary={{ href: "/account-aanmaken", label: "Zet jullie RSVP klaar" }}
        secondary={{ href: "#teksten", label: "Bekijk RSVP-teksten" }}
        note={`Voorbereiden is gratis. Online reacties ontvangen zit in de volledige versie: eenmalig ${PRICE_LABEL}.`}
        visual={<RsvpFormMock />}
      />

      <Toc
        items={[
          { id: "betekenis", label: "Betekenis" },
          { id: "wat-vraag-je", label: "Wat vragen jullie" },
          { id: "eigen-vragen", label: "Eigen vragen" },
          { id: "reactiedatum", label: "Reactiedatum" },
          { id: "teksten", label: "Voorbeeldteksten" },
          { id: "online-rsvp", label: "Online RSVP" },
          { id: "geen-reactie", label: "Geen reactie" },
          { id: "vragen", label: "Vragen" },
        ]}
      />

      <Section id="betekenis" title="Wat betekent RSVP op een trouwuitnodiging?">
        <p className={TEXT}>
          RSVP is de afkorting van het Franse <span lang="fr">répondez s&apos;il vous plaît</span>. In gewoon Nederlands:
          laat even weten of je komt. Het staat op uitnodigingen omdat het bruidspaar de aantallen nodig heeft voor de
          locatie, het eten en de tafelindeling.
        </p>
        <p className={TEXT}>
          Niet iedere gast kent de afkorting. Zet er daarom een gewone zin bij, zoals ‘Laat je voor 1 mei weten of je
          komt?’, en vertel hoe de gast kan reageren.
        </p>
      </Section>

      <Section id="wat-vraag-je" title="Wat vragen jullie bij een RSVP voor een bruiloft?" tone="paper" wide>
        <p className={`max-w-2xl ${TEXT}`}>
          Vraag alleen wat jullie echt nodig hebben. Hoe korter het antwoord, hoe sneller gasten reageren.
        </p>
        <Cards items={ASK} />
      </Section>

      <Section id="eigen-vragen" title="Eigen vragen bij de RSVP instellen" wide>
        <p className={`max-w-2xl ${TEXT}`}>
          Bij Proost Mee bepalen jullie zelf wat gasten invullen. In de laatste stap van de uitnodiging, RSVP, zien jullie
          links de vragen en rechts direct een voorbeeld van het formulier.
        </p>
        <CheckList items={SETUP_STEPS} />
        <p className={TEXT}>
          Dezelfde vragen gelden voor al jullie uitnodigingen, ook als daggasten en avondgasten een eigen versie hebben.
        </p>
      </Section>

      <Section id="reactiedatum" title="Welke reactiedatum kiezen jullie?" tone="paper">
        <p className={TEXT}>
          Een handige richtlijn is drie tot zes weken voor de bruiloft. Controleer eerst wanneer de locatie of cateraar de
          definitieve aantallen wil weten. Zet jullie reactiedatum daar een week of twee voor, zodat er tijd is om gasten
          na te bellen.
        </p>
        <h3 className={`mt-10 ${H3}`}>Rekenvoorbeeld</h3>
        <p className={TEXT}>
          Trouwen jullie op 12 juni en wil de cateraar twee weken van tevoren de aantallen weten, dan is dat 29 mei. Met
          een reactiedatum rond 15 mei houden jullie twee weken over voor gasten die nog niet hebben geantwoord.
        </p>
      </Section>

      <Section id="teksten" title="RSVP tekst: voorbeelden om over te nemen" wide>
        <p className={`max-w-2xl ${TEXT}`}>
          Pas de datum en de manier van reageren aan. De laatste tekst is voor gasten van wie jullie nog niets hoorden.
        </p>
        <ExampleTexts items={TEXTS} />
      </Section>

      <Section id="online-rsvp" title="Online RSVP: gasten reageren in jullie uitnodiging" tone="paper" wide>
        <p className={`max-w-2xl ${TEXT}`}>
          Bij Proost Mee zit het reactieformulier in jullie{" "}
          <Link href="/digitale-trouwkaart" className={INLINE_LINK}>
            digitale trouwkaart
          </Link>
          . Jullie hoeven dus geen antwoordkaartjes mee te sturen, geen apart formulier te bouwen en geen berichten over te
          typen.
        </p>
        <h3 className={`mt-12 ${H3}`}>Zo reageert een gast</h3>
        <CheckList items={GUEST_STEPS} />
        <p className={TEXT}>
          Met een persoonlijke link weet het formulier al wie de gast is, en kan die het antwoord later aanpassen. Bij een
          groepslink typt de gast eerst de voor- en achternaam, zoals die op jullie gastenlijst staat.
        </p>
        <h3 className={`mt-12 ${H3}`}>Dit zien jullie</h3>
        <CheckList items={COUPLE_FEATURES} />
        <ResponsesMock />
      </Section>

      <Section id="geen-reactie" title="Wat doen jullie als gasten niet reageren?">
        <p className={TEXT}>
          Er zijn bijna altijd gasten die het vergeten. Filter na de reactiedatum de gastenlijst op ‘Geen reactie’, dan
          weten jullie precies wie jullie moeten hebben. Stuur zelf een vriendelijk berichtje, bijvoorbeeld de herinneringstekst
          hierboven, of bel even. Krijgen jullie het antwoord aan de telefoon, dan zetten jullie de status zelf goed.
        </p>
      </Section>

      <Faq items={FAQ} title="Veelgestelde vragen over RSVP bij een bruiloft" />

      <RelatedPages
        items={[
          { href: "/digitale-trouwkaart", title: "Digitale trouwkaart maken", text: "Wat erop staat, hoe jullie hem maken en hoe jullie hem versturen." },
          { href: "/save-the-date", title: "Save the date maken", text: "Wanneer jullie hem sturen, wat erop staat en voorbeeldteksten." },
          { href: "/prijzen", title: "Prijzen van Proost Mee", text: "Wat gratis is en wat er in de volledige versie zit." },
        ]}
      />

      <CtaBand
        title="Alle reacties in één lijst"
        text="Maak jullie uitnodiging en zet de gastenlijst klaar. Dan komen de antwoorden straks vanzelf op de goede plek."
        note={`Gratis voorbereiden. Versturen en online RSVP ontvangen kan voor eenmalig ${PRICE_LABEL}.`}
      />
    </MarketingShell>
  );
}
