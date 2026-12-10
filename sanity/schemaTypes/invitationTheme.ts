import { defineField, defineType } from "sanity";

// Moet overeenkomen met FONT_CATALOG in src/lib/invitation/fonts.ts
const FONTS = [
  "League Spartan",
  "Cormorant Garamond",
  "Playfair Display",
  "Lora",
  "DM Serif Display",
  "EB Garamond",
  "Italiana",
  "Gloock",
  "Caprasimo",
  "Young Serif",
  "Oranienbaum",
  "Courier Prime",
  "Inter",
  "Jost",
  "Josefin Sans",
  "DM Sans",
  "Manrope",
  "Zilla Slab",
  "Bodoni Moda",
  "Covered By Your Grace",
];

// Sierlettertypes voor namen en afsluiting (alleen zichtbaar bij de stijlen "Landschap", "Blad", "Strak", "Zoet" en "Limoen").
const SCRIPT_FONTS = ["Playfair Display", "Cormorant Garamond", "Great Vibes", "Pinyon Script", "Allura", "Mrs Saint Delafield", "Yellowtail", "Kaushan Script", "Young Serif", "Gloock", "Covered By Your Grace"];

const colorField = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    description,
    type: "string",
    validation: (rule) =>
      rule
        .required()
        .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, { name: "hex-kleur" })
        .error("Gebruik een hex-kleur, bijvoorbeeld #f4f0ea"),
  });

export const invitationTheme = defineType({
  name: "invitationTheme",
  title: "Uitnodigingsthema",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Naam",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      description:
        "Unieke sleutel van het thema. Gebruikers die dit thema kozen verwijzen hiernaar: wijzig de slug nooit meer nadat het thema in gebruik is.",
      type: "slug",
      options: { source: "title", maxLength: 60 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Korte beschrijving",
      description: "Verschijnt onder de naam in de themakeuze.",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "order",
      title: "Volgorde",
      description: "Lagere cijfers komen eerst in de themakeuze.",
      type: "number",
      initialValue: 10,
    }),
    defineField({
      name: "active",
      title: "Beschikbaar voor gebruikers",
      description: "Zet uit om een thema te verbergen zonder het te verwijderen. Bestaande uitnodigingen blijven werken.",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "headingFont",
      title: "Lettertype koppen",
      type: "string",
      options: { list: FONTS },
      initialValue: "Cormorant Garamond",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "bodyFont",
      title: "Lettertype lopende tekst",
      type: "string",
      options: { list: FONTS },
      initialValue: "Inter",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "scriptFont",
      title: "Lettertype namen (handschrift)",
      description: "Alleen in gebruik bij de stijl 'Natuur': namen in de hero, de afsluiting en de envelop.",
      type: "string",
      options: { list: SCRIPT_FONTS },
      initialValue: "Great Vibes",
    }),
    defineField({
      name: "style",
      title: "Stijl",
      description:
        "Standaard: vlakke secties. Landschap: papieren textuur, gescheurde randen tussen de secties, botanische lijntekeningen en handschrift.",
      type: "string",
      options: {
        list: [
          { title: "Standaard", value: "classic" },
          { title: "Landschap (papier, gescheurde randen, botanisch)", value: "nature" },
          { title: "Blad (elegant, boogfoto, olijftakken)", value: "leaf" },
          { title: "Strak (zwart-wit, grote letters, handschrift)", value: "modern" },
          { title: "Zoet (strepen, boogkaarten, strikje)", value: "sweet" },
          { title: "Limoen (blauw-geel gestreept, citroentakken)", value: "lemon" },
          { title: "Bloemen (crèmepapier, aquarel-wildbloemen in de hoeken)", value: "flowers" },
          { title: "Zonsondergang (oranje, gestapelde kaartjes, golfranden, paperclip)", value: "sunset" },
          { title: "Bourgondisch (gestreept papier, wiebelige kaartrand, kreeft, druiven en glazen)", value: "bourgondisch" },
          { title: "Bordeaux (poederblauw, bordeaux strepen, typemachinetekst)", value: "burgundy" },
          { title: "Landgoed (olijfgroen, boogpanelen, rankenkransen, hart met kant)", value: "landgoed" },
          { title: "Lago (bosgroen en crème, dunne hoofdletters, dubbel kader, strepen)", value: "lago" },
          { title: "Roos (gedrukt papier met klaprozen en takjes in één lijn, fijne hoofdletters)", value: "klaproos" },
          { title: "Winter (greige papier, dennentakken in de hoeken, dennenappel, gespatieerde hoofdletters)", value: "winter" },
          { title: "Reis (reisticket op donkerblauw, wereldbol, vluchtroutes, stempels, kalender met hartje)", value: "reis" },
          { title: "Terra (terracotta op wit papier, datum onder elkaar, dunne lijnen, hoofdletternamen met sierlijk 'en', gestreepte boog)", value: "terra" },
          { title: "Zwart-wit (rustige fotokaart: hoge hoofdletter-titels over een zwart-wit foto, kleine hoofdletters, plakband, kalender met omcirkelde trouwdag)", value: "zwartwit" },
          { title: "Groovy (jaren-zeventigdrukwerk: kaarten met golvende lila rand, gestapelde letters op klaproosrood en madeliefjes)", value: "groovy" },
          { title: "Aurora (grote zachte korrelige kleurverlopen met dun wit serif, lichte papieren kaarten en een gloeiende bol)", value: "aurora" },
          { title: "Tutti Frutti (vrolijk oranje, geel en groen: gele banen, grote oranje ovaal met witte hoofdletters, getekende bloemen, afgeronde kaarten)", value: "mandarijn" },
          { title: "Stijlvol (elegante kaart op crèmepapier: foto in een pil of boog met dun kader, gespatieerde hoofdletternamen met handschrift-'en', datum met de dag in het midden)", value: "stijlvol" },
          { title: "Lang leve (crèmepapier, stiftletters in felle kleur, zwart-wit foto met golvend kader, datum in slab-kapitalen)", value: "cheers" },
          { title: "Groots (enorme handschriftnamen, kleine hoofdletters, dunne lijnen, één inktkleur)", value: "groots" },
          { title: "Proost (kobaltblauw op boterkleurig papier, getekende glazen en strikken, rivier van wijn)", value: "illustrated" },
        ],
        layout: "radio",
      },
      initialValue: "classic",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "buttonShape",
      title: "Vorm van knoppen",
      type: "string",
      options: {
        list: [
          { title: "Afgerond (pil)", value: "pill" },
          { title: "Licht afgerond", value: "rounded" },
          { title: "Rechthoekig", value: "square" },
        ],
        layout: "radio",
      },
      initialValue: "pill",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "colors",
      title: "Kleuren",
      type: "object",
      options: { collapsible: true, collapsed: false },
      fields: [
        colorField("background", "Achtergrond", "Hoofdachtergrond van de uitnodiging."),
        colorField("surface", "Vlak (licht)", "Lichter vlak, o.a. achter het programma."),
        colorField("surfaceAlt", "Vlak (accent)", "Gekleurde secties, zoals aftellen en dresscode."),
        colorField("text", "Tekst", "Kleur van titels en tekst."),
        colorField("muted", "Tekst (zacht)", "Kleur van kleine en ondersteunende tekst."),
        colorField("line", "Lijnen en fotovlakken", "Scheidingslijnen en de plek van foto's."),
        colorField("accent", "Accent", "Kleine sierlijnen en het &-teken."),
        colorField("buttonBackground", "Knop (achtergrond)", "Bijvoorbeeld de RSVP-knop."),
        colorField("buttonText", "Knop (tekst)", "Tekstkleur op de knop."),
        colorField("footerBackground", "Afsluiting (achtergrond)", "Donkere afsluiting onderaan."),
        colorField("footerText", "Afsluiting (tekst)", "Tekstkleur in de afsluiting."),
        colorField("envelope", "Doorkijk (deuren)", "Kleur van de deuren bij het openen van de uitnodiging."),
        colorField("envelopeCard", "Doorkijk (zegel)", "Kleur van het zegel op de deuren."),
      ],
    }),
  ],
  orderings: [
    { title: "Volgorde", name: "order", by: [{ field: "order", direction: "asc" }] },
  ],
  preview: {
    select: { title: "title", subtitle: "description", active: "active" },
    prepare: ({ title, subtitle, active }) => ({
      title: active === false ? `${title} (verborgen)` : title,
      subtitle,
    }),
  },
});
