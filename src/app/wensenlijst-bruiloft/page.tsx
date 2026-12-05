import Link from "next/link";
import { CtaBand } from "@/components/landing/bits";
import { MarketingShell } from "@/components/landing/marketing-shell";
import { PhoneFrame } from "@/components/landing/phone";
import { Cards, CheckList, ExampleTexts, Faq, INLINE_LINK, RelatedPages, Section, SeoHero, TEXT, Toc } from "@/components/landing/seo-page";
import { JsonLd } from "@/components/json-ld";
import { publicPageMetadata } from "@/lib/seo";
import { PRICE_LABEL } from "@/lib/stripe";
import { seoPageStructuredData } from "@/lib/structured-data";

// Zoekterm: "cadeaulijst bruiloft" / "wensenlijst bruiloft" (klein volume; Ahrefs NL 3-12-2026: 40 per maand voor de eerste).
// Zet hier alleen wat de app echt kan. Er zijn geen betalingen of gezamenlijke bijdragen, de wensenlijst staat niet
// vanzelf in de uitnodiging, e-mailadressen worden niet geverifieerd en gegevens ophalen lukt niet bij elke winkel.

const PAGE = {
  path: "/wensenlijst-bruiloft",
  name: "Wensenlijst bruiloft",
  title: "Wensenlijst bruiloft: online cadeaulijst maken | Proost Mee",
  description:
    "Maak een online wensenlijst voor jullie bruiloft in de stijl van jullie uitnodiging. Gasten vinken cadeaus af, jullie zien niet wie. Met voorbeeldteksten.",
};

export const metadata = publicPageMetadata(PAGE);

const FAQ = [
  {
    q: "Zien wij wie welk cadeau geeft?",
    a: "Nee. In Proost Mee zien jullie dat een cadeau is afgevinkt, niet door wie. Het e-mailadres dat de gast invult, krijgen jullie niet te zien.",
  },
  {
    q: "Hebben gasten een account nodig?",
    a: "Nee. Gasten openen de wensenlijst via de link. Willen ze een cadeau afvinken, dan vullen ze alleen hun e-mailadres in. Er gaat geen e-mail naar dat adres.",
  },
  {
    q: "Kan een gast het vinkje weer weghalen?",
    a: "Ja, in dezelfde browser waarin het cadeau is afgevinkt. Lukt dat niet meer, bijvoorbeeld op een andere telefoon, dan kunnen jullie het cadeau zelf weer vrijgeven.",
  },
  {
    q: "Kunnen we cadeaus uit elke webshop toevoegen?",
    a: "Jullie kunnen bij elk cadeau een link naar een webshop zetten. Met de knop ‘Gegevens ophalen’ probeert Proost Mee de titel, beschrijving, prijs en afbeelding over te nemen. Dat lukt niet bij elke winkel; dan vullen jullie de gegevens zelf in.",
  },
  {
    q: "Kunnen gasten geld geven of samen bijdragen?",
    a: "Proost Mee regelt geen betalingen. Jullie kunnen een wens zonder link of prijs toevoegen, zoals een bijdrage aan de huwelijksreis, en daarbij uitleggen hoe gasten kunnen geven. Let op: elk cadeau kan maar door één gast worden afgevinkt.",
  },
  {
    q: "Staat de wensenlijst automatisch in de uitnodiging?",
    a: "Nee. De wensenlijst heeft een eigen link. Willen jullie hem in de uitnodiging zetten, voeg dan een tekstblok toe met een knop naar die link.",
  },
  {
    q: "Wat kost de wensenlijst?",
    a: `Samenstellen kan gratis, nadat jullie de trouwuitnodiging hebben gemaakt. Delen met gasten hoort bij de volledige versie: eenmalig ${PRICE_LABEL}, samen met het versturen van de uitnodiging. Er is geen abonnement.`,
  },
];

const IDEAS = [
  { title: "Voor in huis", text: "Bijvoorbeeld servies, een goede pan, beddengoed of iets voor in de tuin." },
  { title: "Samen iets beleven", text: "Een diner, een weekendje weg, concertkaarten of een workshop voor twee." },
  { title: "Voor de huwelijksreis", text: "Een losse wens, zoals een etentje op reis. Zet erbij hoe gasten kunnen bijdragen." },
  { title: "Voor elk budget", text: "Zet zowel kleine als grotere cadeaus op de lijst, zodat iedere gast iets passends vindt." },
];

const STEPS = [
  "Open in Proost Mee ‘Wensenlijst’ en maak de lijst aan.",
  "Plak een link naar een artikel en kies ‘Gegevens ophalen’, of vul naam, beschrijving en prijs zelf in.",
  "Voeg eventueel een eigen afbeelding toe en zet de cadeaus in de volgorde die jullie willen.",
  "Pas de titel en de inleiding aan en bekijk in het voorbeeld hoe gasten de lijst zien.",
  "Maak jullie trouwuitnodiging, als die er nog niet is. De wensenlijst neemt het thema, de kleuren, jullie namen en de datum daaruit over.",
  "Deel de eigen link via WhatsApp, e-mail of door hem te kopiëren.",
];

const CLAIM = [
  "De gast tikt bij een cadeau op ‘Dit geef ik’ en vult een e-mailadres in.",
  "Andere gasten zien daarna ‘Al afgevinkt’, zodat niemand hetzelfde cadeau koopt.",
  "Jullie zien wel dat het cadeau is afgevinkt, niet door wie.",
  "Bedenkt de gast zich, dan haalt die het vinkje in dezelfde browser weer weg. Jullie kunnen een cadeau ook zelf vrijgeven.",
];

const TEXTS = [
  { title: "Klassiek", text: "Jullie aanwezigheid is het mooiste cadeau.\n\nWillen jullie ons toch iets geven? Op onze wensenlijst staan een paar ideeën." },
  { title: "Luchtig", text: "Cadeau-stress? Niet nodig.\n\nWe hebben een lijstje gemaakt. Vink af wat je geeft, dan krijgen we geen drie broodroosters." },
  { title: "Huwelijksreis", text: "We dromen van een mooie reis na de bruiloft.\n\nOp onze wensenlijst lees je hoe je daaraan kunt bijdragen." },
  { title: "Niets moet", text: "Het belangrijkste is dat je erbij bent.\n\nDe wensenlijst is er alleen voor wie graag een idee wil." },
];

export default function WensenlijstBruiloftPage() {
  return (
    <MarketingShell>
      <JsonLd data={seoPageStructuredData({ ...PAGE, faq: FAQ })} />

      <SeoHero
        crumb={PAGE.name}
        eyebrow="Cadeaulijst"
        title="Wensenlijst voor jullie bruiloft"
        intro="Op een online wensenlijst zetten jullie de cadeaus die jullie graag krijgen. Gasten openen de lijst via een link, in dezelfde stijl als jullie uitnodiging, en vinken af wat ze geven. Jullie zien niet wie."
        primary={{ href: "/account-aanmaken", label: "Maak jullie wensenlijst" }}
        secondary={{ href: "#teksten", label: "Bekijk voorbeeldteksten" }}
        note={`Samenstellen is gratis. Delen met gasten zit in de volledige versie: eenmalig ${PRICE_LABEL}.`}
        visual={
          <div role="img" aria-label="Voorbeeld van een wensenlijst voor een bruiloft op een telefoon, met een braadpan en een afgevinkt cadeau">
            <PhoneFrame slugs={["creme-taupe"]} tone="olive" wishlist className="mx-auto w-full max-w-[18rem]" />
          </div>
        }
      />

      <Toc
        items={[
          { id: "wat-erop", label: "Wat erop" },
          { id: "maken", label: "Zelf maken" },
          { id: "afvinken", label: "Afvinken" },
          { id: "teksten", label: "Voorbeeldteksten" },
          { id: "vragen", label: "Vragen" },
        ]}
      />

      <Section id="wat-erop" title="Wat zetten jullie op een wensenlijst voor de bruiloft?" wide>
        <p className={`max-w-2xl ${TEXT}`}>
          Alles waar jullie echt blij mee zijn. Een korte zin bij een cadeau helpt gasten begrijpen waarom het op de lijst
          staat.
        </p>
        <Cards items={IDEAS} />
      </Section>

      <Section id="maken" title="Zo maken jullie een online cadeaulijst" tone="paper">
        <CheckList items={STEPS} />
        <p className={TEXT}>
          Op de lijst passen maximaal 100 cadeaus. Nog geen uitnodiging?{" "}
          <Link href="/digitale-trouwkaart" className={INLINE_LINK}>
            Lees hoe jullie een digitale trouwkaart maken
          </Link>
          .
        </p>
      </Section>

      <Section id="afvinken" title="Gasten vinken af, de verrassing blijft">
        <CheckList items={CLAIM} />
        <p className={TEXT}>
          Het afvinken is een afspraak tussen gasten, geen bestelling of betaling. Het e-mailadres wordt niet gecontroleerd.
          Wat we ermee doen, staat in de{" "}
          <Link href="/privacy" className={INLINE_LINK}>
            privacyverklaring
          </Link>
          .
        </p>
      </Section>

      <Section id="teksten" title="Cadeaulijst tekst: voorbeelden om over te nemen" tone="paper" wide>
        <p className={`max-w-2xl ${TEXT}`}>Gebruik een tekst als inleiding boven jullie wensenlijst, of in de uitnodiging.</p>
        <ExampleTexts items={TEXTS} />
      </Section>

      <Faq items={FAQ} title="Veelgestelde vragen over de wensenlijst" />

      <RelatedPages
        items={[
          { href: "/digitale-trouwkaart", title: "Digitale trouwkaart maken", text: "Wat erop staat, hoe jullie hem maken en hoe jullie hem versturen." },
          { href: "/rsvp-bruiloft", title: "RSVP voor jullie bruiloft", text: "Wat RSVP betekent, voorbeeldteksten en online reacties ontvangen." },
          { href: "/prijzen", title: "Prijzen van Proost Mee", text: "Wat gratis is en wat er in de volledige versie zit." },
        ]}
      />

      <CtaBand
        title="Maak jullie wensenlijst"
        text="Stel de lijst alvast samen. Om te delen maken jullie eerst de trouwuitnodiging, want de lijst krijgt dezelfde stijl."
        note={`Gratis samenstellen. Delen met gasten kan voor eenmalig ${PRICE_LABEL}.`}
      />
    </MarketingShell>
  );
}
