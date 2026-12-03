import { CheckIcon, GiftIcon, ListIcon, PenIcon, SendIcon, Sparkle, UsersIcon } from "@/components/icons";

export const STEPS = [
  {
    n: "01",
    title: "Ontwerp jullie uitnodiging",
    text: "Kies een thema, kleuren en een openingsanimatie en vul jullie namen en datum in. Met contentblokken vertellen jullie alles over de dag en bij RSVP stellen jullie in wat gasten invullen.",
  },
  {
    n: "02",
    title: "Maak de gastenlijst",
    text: "Voeg gasten toe met e-mail, telefoonnummer, +1 en dieetwensen. Deel ze in groepen in, zoals familie, vrienden of collega's.",
  },
  {
    n: "03",
    title: "Verstuur en volg",
    text: "Verstuur de uitnodiging zelf via WhatsApp, e-mail of een link per groep. Daarna zien jullie per persoon wie komt, wie niet en wie nog moet reageren.",
  },
];

export const FEATURES: { icon: typeof GiftIcon; title: string; text: string; link?: { href: string; label: string } }[] = [
  {
    icon: PenIcon,
    title: "Uitnodiging naar jullie smaak",
    text: "Thema's, kleuren en contentblokken. Jullie uitnodiging voelt als jullie, niet als een template.",
  },
  {
    icon: Sparkle,
    title: "Een openingsanimatie",
    text: "Kies hoe de uitnodiging opent. Het eerste moment is meteen een klein cadeautje voor jullie gasten.",
  },
  {
    icon: UsersIcon,
    title: "Gastenlijst en groepen",
    text: "Alles per gast op één plek: naam, contactgegevens, +1 en dieetwensen. Gegroepeerd zoals jullie dat willen.",
  },
  {
    icon: CheckIcon,
    title: "RSVP's in één overzicht",
    text: "Geen losse appjes meer. Gasten reageren online en jullie zien direct wie ja, nee of nog niets heeft gezegd. Stel zelf vragen in, zoals over vervoer of overnachting.",
  },
  {
    icon: SendIcon,
    title: "Save the Date, uitnodiging en nabericht",
    text: "Drie momenten, één plek. Kondig de datum aan, nodig uit en bedank iedereen na de bruiloft.",
  },
  {
    icon: ListIcon,
    title: "To-do lijst met deadlines",
    text: "Plan alles wat nog moet gebeuren en koppel het aan een persoon. Proost Mee vinkt zelf af wanneer de gastenlijst klaar is of de uitnodigingen zijn verstuurd.",
  },
  {
    icon: GiftIcon,
    title: "Wensenlijst voor cadeaus",
    text: "Zet jullie cadeauwensen in dezelfde stijl als de uitnodiging en deel ze met een eigen link. Gasten vinken af wat ze geven, zonder dat jullie zien wie.",
    link: { href: "/wensenlijst-bruiloft", label: "Meer over de wensenlijst" },
  },
];
