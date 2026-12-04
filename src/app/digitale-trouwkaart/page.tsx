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

// Zoekterm: "digitale trouwkaart" (ook: digitale trouwkaart maken, online trouwkaart, trouwkaart via WhatsApp).
// De homepage richt zich op "digitale uitnodiging bruiloft met RSVP". Zet hier alleen wat de app echt kan.

const PAGE = {
  path: "/digitale-trouwkaart",
  name: "Digitale trouwkaart",
  title: "Digitale trouwkaart maken met online RSVP | Proost Mee",
  description: `Maak online jullie digitale trouwkaart en deel hem via WhatsApp, mail of link. Gasten reageren online. Gratis ontwerpen, versturen eenmalig ${PRICE_LABEL}.`,
};

export const metadata = publicPageMetadata(PAGE);

const FAQ = [
  {
    q: "Wat is een digitale trouwkaart?",
    a: "Een digitale trouwkaart is een uitnodiging voor jullie bruiloft die gasten online openen via een link. Er hoeft niets gedrukt of op de post. Bij Proost Mee heet dit de trouwuitnodiging: een pagina met jullie namen, de datum, de praktische informatie en een RSVP-knop.",
  },
  {
    q: "Is een digitale trouwkaart gratis?",
    a: `Het maken is bij Proost Mee gratis: jullie ontwerpen de kaart en zetten de gastenlijst klaar zonder te betalen. Willen jullie de kaart naar gasten versturen en reacties ontvangen, dan betalen jullie eenmalig ${PRICE_LABEL}. Er is geen abonnement en jullie betalen niet per gast.`,
  },
  {
    q: "Hoe versturen jullie een digitale trouwkaart via WhatsApp?",
    a: "Staat er bij een gast een telefoonnummer, dan staat er in Proost Mee een WhatsApp-knop bij die gast. Die opent een kant-en-klaar bericht met de naam en de persoonlijke link. Jullie versturen het zelf, vanaf jullie eigen nummer. Versturen kan ook via jullie eigen e-mail of door de link te kopiëren.",
  },
  {
    q: "Hebben gasten een app of account nodig?",
    a: "Nee. Gasten tikken op de link en de trouwkaart opent in de browser van hun telefoon, tablet of computer. Reageren kan daar ook, zonder in te loggen.",
  },
  {
    q: "Kunnen we de trouwkaart na het versturen nog aanpassen?",
    a: "Ja. Passen jullie bijvoorbeeld een tijd of het adres aan, dan zien gasten via dezelfde link de nieuwe versie. Stuur wel even een berichtje als het om een belangrijke wijziging gaat, want gasten krijgen daar niet vanzelf een melding van.",
  },
  {
    q: "Kunnen daggasten en avondgasten een eigen trouwkaart krijgen?",
    a: "Ja. Elke groep uit jullie gastenlijst kan een eigen versie krijgen, met een eigen programma en eigen teksten. Thema, kleuren, openingsanimatie en de algemene gegevens van de bruiloft blijven gelijk.",
  },
];

const BLOCKS = [
  "Jullie namen, de trouwdatum en een aftelklok",
  "Jullie verhaal, met een foto als jullie dat willen",
  "Het programma van de dag, met tijden",
  "De locatie, met een knop naar de route",
  "De dresscode, met de kleuren erbij",
  "Tekstblokken voor bijvoorbeeld cadeautips of parkeren, eventueel met een knop naar een andere website",
  "Extra afbeeldingen",
  "Een RSVP-knop waarmee gasten laten weten of ze komen",
];

const STEPS = [
  {
    title: "1. Maak een account",
    text: "Maak een gratis account aan. Betaalgegevens zijn daarvoor niet nodig.",
  },
  {
    title: "2. Kies een thema en kleuren",
    text: "Kies het ontwerp dat bij jullie bruiloft past en daarbij een kleurenpalet.",
  },
  {
    title: "3. Vul jullie gegevens in",
    text: "Namen, datum, tijd en plaats. Daarna zetten jullie de blokken aan die jullie nodig hebben en schrijven jullie de teksten.",
  },
  {
    title: "4. Kies hoe de kaart opent",
    text: "Met een envelop die opengaat, met een doorkijk of meteen open. In het voorbeeld zien jullie wat de gast ziet.",
  },
  {
    title: "5. Zet de gastenlijst klaar",
    text: "Voeg gasten toe of importeer ze uit een CSV-bestand. Verdeel ze in groepen, zoals daggasten en avondgasten.",
  },
  {
    title: "6. Verstuur de kaart",
    text: "Met de volledige versie delen jullie de persoonlijke links via WhatsApp of e-mail, of een link per groep.",
  },
];

const CHECKLIST = [
  "Jullie namen",
  "Dat jullie gaan trouwen en dat de gast is uitgenodigd",
  "De datum en de begintijd",
  "De locatie of locaties, met adres",
  "Voor welk deel van de dag de gast is uitgenodigd",
  "De dresscode, als die er is",
  "Voor wanneer en hoe gasten reageren",
  "Bij wie gasten terecht kunnen met vragen, bijvoorbeeld de ceremoniemeester",
];

const TEXTS = [
  {
    title: "Klassiek",
    text: "Met veel plezier nodigen wij jullie uit voor ons huwelijk op zaterdag 12 juni.\n\nWij hopen deze bijzondere dag samen met jullie te vieren.\n\nEmma & Finn",
  },
  {
    title: "Luchtig",
    text: "We zeggen ja! En dat vieren we natuurlijk niet zonder jou.\n\nKom je op 12 juni met ons proosten, eten en dansen?\n\nLiefs, Emma & Finn",
  },
  {
    title: "Voor avondgasten",
    text: "Op 12 juni geven wij elkaar het jawoord.\n\nVanaf 20.00 uur barst het feest los en daar hopen we jou te zien!\n\nEmma & Finn",
  },
  {
    title: "Kort en persoonlijk",
    text: "Wij gaan trouwen en jij hoort erbij.\n\nAlles over onze dag vind je in deze uitnodiging. Laat je weten of je komt?",
  },
];

const EXAMPLES = [
  { slug: "leaf", name: "Blad" },
  { slug: "groots", name: "Groots" },
  { slug: "modern", name: "Strak" },
];

export default function DigitaleTrouwkaartPage() {
  return (
    <MarketingShell>
      <JsonLd data={seoPageStructuredData({ ...PAGE, faq: FAQ })} />

      <SeoHero
        crumb={PAGE.name}
        eyebrow="Online trouwkaart"
        title="Digitale trouwkaart maken"
        intro="Een digitale trouwkaart is jullie trouwuitnodiging als persoonlijke link. Bij Proost Mee maken jullie hem zelf online, in een thema dat bij jullie past. Gasten openen hem op hun telefoon en laten meteen weten of ze komen."
        primary={{ href: "/account-aanmaken", label: "Maak jullie trouwkaart" }}
        secondary={{ href: "#voorbeelden", label: "Bekijk voorbeelden" }}
        note={`Ontwerpen is gratis. Versturen en reacties ontvangen kan met de volledige versie: eenmalig ${PRICE_LABEL}, geen abonnement.`}
        visual={
          <div role="img" aria-label="Voorbeeld van een digitale trouwkaart op een telefoon">
            <PhoneFrame slugs={["leaf"]} className="mx-auto w-full max-w-[17rem]" />
          </div>
        }
      />

      <Toc
        items={[
          { id: "wat-staat-erin", label: "Wat staat erin" },
          { id: "voorbeelden", label: "Voorbeelden" },
          { id: "zelf-maken", label: "Zelf maken" },
          { id: "versturen", label: "Versturen" },
          { id: "teksten", label: "Teksten" },
          { id: "kosten", label: "Kosten" },
          { id: "vragen", label: "Vragen" },
        ]}
      />

      <Section id="wat-staat-erin" title="Wat staat er op jullie digitale trouwkaart?">
        <p className={TEXT}>
          Op een digitale trouwkaart is meer ruimte dan op een gewone kaart. Gasten vinden alles over jullie dag op één plek.
          Jullie bepalen zelf welke blokken erop staan:
        </p>
        <CheckList items={BLOCKS} />
      </Section>

      <Section id="voorbeelden" title="Voorbeelden van digitale trouwkaarten" tone="paper" wide>
        <p className={`max-w-2xl ${TEXT}`}>
          Hieronder zien jullie drie voorbeelden met verzonnen namen. Elk thema heeft een eigen stijl, van rustig en groen tot
          strak of groots. Jullie eigen namen, teksten en foto&apos;s komen op de plek van het voorbeeld.
        </p>
        <div className="mt-10 grid grid-cols-3 items-start gap-3 sm:gap-8">
          {EXAMPLES.map((e) => (
            <figure key={e.slug}>
              <div role="img" aria-label={`Digitale trouwkaart in het thema ${e.name}`}>
                <PhoneFrame slugs={[e.slug]} className="w-full" />
              </div>
              <figcaption className="mt-3 text-center text-sm text-ink/65">Thema {e.name}</figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-8">
          <Link href="/themas" className={INLINE_LINK}>
            Bekijk alle trouwkaartthema&apos;s
          </Link>
        </p>
      </Section>

      <Section id="zelf-maken" title="Zelf een digitale trouwkaart maken in 6 stappen" wide>
        <p className={`max-w-2xl ${TEXT}`}>
          Ontwerpervaring hebben jullie niet nodig. Jullie vullen de gegevens in en zien in het voorbeeld meteen hoe de kaart wordt.
        </p>
        <Cards items={STEPS} columns={3} />
      </Section>

      <Section id="versturen" title="Digitale trouwkaart versturen via WhatsApp, mail of link" tone="paper">
        <p className={TEXT}>
          Jullie versturen de trouwkaart zelf. Zo komt het bericht van jullie eigen nummer of e-mailadres, en niet van een
          onbekende afzender.
        </p>
        <h3 className={`mt-10 ${H3}`}>Een persoonlijke link per gast</h3>
        <p className={TEXT}>
          Elke gast krijgt een eigen link. Bij gasten met een telefoonnummer staat een WhatsApp-knop met een kant-en-klaar
          bericht. Voor e-mail is er een knop die jullie eigen mailprogramma opent. Het bericht passen jullie zelf aan.
        </p>
        <h3 className={`mt-10 ${H3}`}>Eén link per groep</h3>
        <p className={TEXT}>
          Handig voor bijvoorbeeld een familie-app of de collega&apos;s. Iedereen opent dezelfde link en typt bij het
          reageren de eigen voor- en achternaam, zoals die op jullie gastenlijst staat.
        </p>
        <h3 className={`mt-10 ${H3}`}>Reacties komen in jullie gastenlijst</h3>
        <p className={TEXT}>
          Gasten tikken op de RSVP-knop en hun antwoord staat bij hun naam, met dieetwensen en de antwoorden op vragen die jullie zelf instellen.{" "}
          <Link href="/rsvp-bruiloft" className={INLINE_LINK}>
            Zo werkt online RSVP voor jullie bruiloft
          </Link>
          .
        </p>
      </Section>

      <Section id="teksten" title="Wat zetten jullie op een trouwkaart?" wide>
        <p className={`max-w-2xl ${TEXT}`}>
          Zorg dat gasten zonder navragen weten wanneer ze waar moeten zijn. Loop dit lijstje na:
        </p>
        <CheckList items={CHECKLIST} />
        <h3 className={`mt-14 ${H3}`}>Voorbeeldteksten voor jullie trouwuitnodiging</h3>
        <p className={`max-w-2xl ${TEXT}`}>Neem een tekst over en vervang de namen, datum en tijd door die van jullie.</p>
        <ExampleTexts items={TEXTS} />

        <h3 className={`mt-14 ${H3}`}>Wanneer versturen jullie de trouwuitnodiging?</h3>
        <p className={`max-w-2xl ${TEXT}`}>
          Veel bruidsparen versturen de uitnodiging ongeveer twee tot drie maanden voor de bruiloft. Een vaste regel is er
          niet: moeten gasten reizen of vrij vragen, stuur hem dan eerder. Willen jullie de datum al veel eerder laten
          weten? Lees dan{" "}
          <Link href="/save-the-date" className={INLINE_LINK}>
            wanneer jullie een save the date sturen
          </Link>
          .
        </p>
      </Section>

      <Section id="kosten" title="Wat kost een digitale trouwkaart?" tone="sage">
        <p className={TEXT}>
          Bij Proost Mee is ontwerpen gratis. Versturen en online reacties ontvangen zit in de volledige versie. Die kost
          eenmalig {PRICE_LABEL}, zonder abonnement. Jullie betalen niet per kaart en ook geen porto, en een wijziging
          hoeft niet opnieuw gedrukt te worden.
        </p>
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
          <Link href="/prijzen" className={INLINE_LINK}>
            Bekijk wat er bij de prijs zit
          </Link>
          <Link href="/wensenlijst-bruiloft" className={INLINE_LINK}>
            Voeg een wensenlijst voor cadeaus toe
          </Link>
          <Link href="/#vergelijking" className={INLINE_LINK}>
            Vergelijk digitaal met papieren trouwkaarten
          </Link>
        </p>
      </Section>

      <Faq items={FAQ} title="Veelgestelde vragen over de digitale trouwkaart" />

      <RelatedPages
        items={[
          { href: "/rsvp-bruiloft", title: "RSVP voor jullie bruiloft", text: "Wat RSVP betekent, voorbeeldteksten en online reacties ontvangen." },
          { href: "/save-the-date", title: "Save the date maken", text: "Wanneer jullie hem sturen, wat erop staat en voorbeeldteksten." },
          { href: "/zo-werkt-het", title: "Zo werkt Proost Mee", text: "Van uitnodiging en gastenlijst tot de reacties van jullie gasten." },
        ]}
      />

      <CtaBand
        title="Maak jullie digitale trouwkaart"
        text="Kies een thema, vul jullie gegevens in en bekijk meteen het resultaat."
        note={`Gratis ontwerpen. Versturen kan voor eenmalig ${PRICE_LABEL}, zonder abonnement.`}
      />
    </MarketingShell>
  );
}
