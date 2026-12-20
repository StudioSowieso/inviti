import type { RsvpQuestion } from "@/lib/rsvp-questions";

export type ButtonShape = "pill" | "rounded" | "square";

/**
 * Visuele stijl van een thema, boven op kleuren en lettertypes:
 * - classic: vlakke secties zoals in het basisontwerp
 * - nature: papieren textuur, gescheurde randen, botanische lijntekeningen en een scriptlettertype
 * - leaf: elegant en gelijkmatig: boogvormige foto, dunne lijnen en olijftakken als scheiding
 * - sweet: gestreept behang, witte boogkaarten met dubbele rand en een strikje
 * - lemon: blauw-geel gestreept behang, crèmekaarten met gestreepte rand en getekende citroentakken
 * - flowers: crèmepapier met aquarel-wildbloemtakken in de hoeken en gespatieerde hoofdletters
 * - sunset: oranje tafel met gestapelde kaartjes in perzik, rood en roze, golvende randen en halfronde kaartjes met paperclip
 * - bourgondisch: gestreept papier met een wiebelige kaartrand en olijfgroene lijntekeningen (kreeft, oesters, druiven, glazen)
 * - burgundy: poederblauw papier met bordeaux typemachinetekst, hoge hoofdletters, bordeaux strepen en golvende kaartjes
 * - landgoed: diep olijfgroen met crème boogpanelen, rankenkransen, sierlijk schrift en een hart met kanten rand
 * - lago: bosgroen en crème, dunne hoge hoofdletters, sierlijk schrift, dubbel fotokader en een RSVP-blok met strepen
 * - groots: enorme sierlijke handschriftnamen, kleine hoofdletters met veel letterruimte en dunne lijnen in één inktkleur
 * - klaproos: gedrukt papier met klaprozen en takjes in één dunne lijn, fijne hoofdletters voor de namen en veel witruimte
 * - winter: greige papier met donkergroene dennentakken in de hoeken, een dennenappel, gecentreerde namen in wijd gespatieerde hoofdletters en schuine kleine regels
 * - reis: reisticket: crème tickets met gekartelde randen en een scheurlijn op donkerblauw, een wereldbol, gestippelde vluchtroutes, poststempels, een kalender met een hartje en een tijdlijn
 * - illustrated: kobaltblauw op boterkleurig papier, dikke retro-letters in kleine letters, getekende glazen, strikken en een rivier van wijn
 * - terra: terracotta op wit papier, datum onder elkaar met dunne verticale lijnen, grote hoofdletternamen met sierlijk "en" en een boog van gestreepte banen
 * - cheers: kleurrijk crèmepapier met stiftletters in felle kleur, een zwart-wit foto met golvend kader waar de namen overheen vallen en een datum in slab-kapitalen
 * - zwartwit: rustige fotokaart in zwart-wit: hoge hoofdletter-titels over een zwart-wit foto, kleine hoofdletters, plakband en een kalender met de trouwdag omcirkeld
 * - stijlvol: elegante drukwerkkaart op crèmepapier: foto in een pil of boog met dun kader, namen in gespatieerde hoofdletters met een klein handschrift-"en", datum met de dag in het midden
 * - groovy: jaren-zeventigdrukwerk: kaarten met golvende lila rand, gestapelde letters op klaproosrood, madeliefjes
 * - aurora: grote zachte korrelige kleurverlopen waar dun wit serif direct op staat, met lichte papieren kaarten, dunne lijnen en een gloeiende bol
 * - mandarijn: vrolijke set in oranje, geel en groen: gele banen, grote oranje ovaal met witte hoofdletters, getekende bloemen en afgeronde kaarten
 * - modern: editorial zwart-wit met greige, extra grote letters, handschrift en witte kaarten
 */
export type ThemeStyle = "classic" | "nature" | "leaf" | "modern" | "sweet" | "lemon" | "flowers" | "sunset" | "bourgondisch" | "burgundy" | "landgoed" | "lago" | "illustrated" | "groots" | "klaproos" | "winter" | "reis" | "terra" | "cheers" | "zwartwit" | "stijlvol" | "mandarijn" | "aurora" | "groovy";

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  line: string;
  accent: string;
  buttonBackground: string;
  buttonText: string;
  footerBackground: string;
  footerText: string;
  envelope: string;
  envelopeCard: string;
};

/** Een kleuroptie van een thema: een complete set kleuren die bij elkaar past. */
export type ThemePalette = {
  slug: string;
  title: string;
  colors: ThemeColors;
};

/** Een thema zoals het uit Sanity komt (of uit de ingebouwde fallback). */
export type InvitationTheme = {
  slug: string;
  title: string;
  description: string;
  /** Standaardkleuren; de gekozen kleuroptie (zie `palettes`) vervangt deze bij het renderen. */
  colors: ThemeColors;
  /** Drie kleuropties, de eerste is "standaard" (= `colors`). */
  palettes: ThemePalette[];
  headingFont: string;
  bodyFont: string;
  /** Sierlettertype voor namen en afsluiting (alleen zichtbaar bij style "nature" en "leaf"). */
  scriptFont: string;
  buttonShape: ButtonShape;
  style: ThemeStyle;
};

export type ProgramItem = { time: string; title: string; subtitle: string };

/** `photo` (optioneel) is de achtergrondfoto van het beginscherm in thema's die dat ondersteunen (zoals "lago"). */
/** `bw` (optioneel) bij blokken met een foto: true = zwart-wit, false = kleur, leeg = de standaard van het thema. */
export type HeroBlock = { type: "hero"; enabled: boolean; eyebrow: string; /** Slotregel onderaan de hero (ticket bij "Jullie reis", "good times to follow" bij "Funky"); leeg of afwezig = standaardtekst. */ tagline?: string; /** Kleine titel bovenaan het ticket van "Jullie reis"; leeg = standaardtekst. */ label?: string; /** Tekst achter "Klasse" op het ticket van "Jullie reis"; leeg = standaardtekst. */ detail?: string; photo?: string; bw?: boolean; /** Alleen bij Save the Date en After Wedding: eigen namen, datum (YYYY-MM-DD) en plaats in plaats van die van de trouwuitnodiging; leeg = overnemen. */ partner1?: string; partner2?: string; date?: string; city?: string };
export type CountdownBlock = { type: "countdown"; enabled: boolean; eyebrow: string; title: string };
/** `photo` is de openbare URL van een geüploade foto in de bucket "invitation-photos" (leeg = geen foto). */
export type StoryBlock = { type: "story"; enabled: boolean; eyebrow: string; title: string; text: string; photo?: string; bw?: boolean };
export type ProgramBlock = {
  type: "program";
  enabled: boolean;
  eyebrow: string;
  title: string;
  items: ProgramItem[];
};
export type LocationBlock = {
  type: "location";
  enabled: boolean;
  eyebrow: string;
  title: string;
  address: string;
  /** Google Maps-link voor de knop "Bekijk route"; leeg = zoeken op naam en plaats. */
  mapsUrl?: string;
  /** Tekst op de routeknop; leeg = "Bekijk route". */
  routeLabel?: string;
  /** Openbare URL van een geüploade foto van de locatie (leeg = voorbeeldfoto). */
  photo?: string;
  bw?: boolean;
};
export type DresscodeBlock = {
  type: "dresscode";
  enabled: boolean;
  eyebrow: string;
  title: string;
  text: string;
  colors: string[];
};
export type RsvpBlock = {
  type: "rsvp";
  enabled: boolean;
  eyebrow: string;
  title: string;
  text: string;
  buttonLabel: string;
};
/**
 * Een extra tekstblok met een titel en een beschrijving. Er kunnen er meerdere zijn; `id` onderscheidt ze.
 * `buttonUrl` (optioneel) geeft een knop naar een andere pagina; `buttonLabel` is de tekst erop.
 */
export type TextBlock = { type: "text"; id: string; enabled: boolean; title: string; text: string; buttonLabel?: string; buttonUrl?: string; /** Cadeauwensen: de knop wijst automatisch naar de wensenlijst (de link wordt bij het opslaan ingevuld). */ gift?: boolean };
/** Een extra afbeelding (foto uit de eigen bucket) met een optioneel bijschrift. Er kunnen er meerdere zijn. */
export type ImageBlock = { type: "image"; id: string; enabled: boolean; photo: string; caption: string; bw?: boolean };
export type FooterBlock = { type: "footer"; enabled: boolean; closing: string; contactEmail: string; /** Tekst voor het e-mailadres; leeg = "Vragen? mail naar". */ contactLabel?: string };

export type Block =
  | HeroBlock
  | CountdownBlock
  | StoryBlock
  | ProgramBlock
  | LocationBlock
  | DresscodeBlock
  | RsvpBlock
  | TextBlock
  | ImageBlock
  | FooterBlock;

export type BlockType = Block["type"];

/**
 * "envelope" = een envelop die opengaat; "reveal" = de doorkijk van het thema (takken, pagina's of
 * deuren); "none" opent direct.
 */
export type InvitationAnimation = "envelope" | "reveal" | "none";

/** De twee extra pagina's naast de trouwuitnodiging. */
export type ExtraKind = "save_the_date" | "after_wedding";

export type InvitationConfig = {
  /** Alleen gezet bij een Save the Date of After Wedding; zonder dit veld is het de trouwuitnodiging. */
  kind?: ExtraKind;
  version: 1;
  partner1: string;
  partner2: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm, gebruikt voor het aftellen */
  time: string;
  city: string;
  animation: InvitationAnimation;
  /** Gekozen kleuroptie van het thema; "standaard" of onbekend geeft de basiskleuren. */
  palette: string;
  /** Volgorde van de blokken; hero staat altijd eerst en footer altijd laatst. */
  blocks: Block[];
  /**
   * Alleen bij uitnodigingen per groep: false = automatisch gemaakt als kopie en nog nooit aangepast.
   * true = de gebruiker heeft deze uitnodiging opgeslagen; afwezig = oudere uitnodiging.
   */
  customized?: boolean;
  /** Eigen vragen in het RSVP-formulier; ontbreekt het veld (oudere uitnodiging), dan geldt de standaardvraag. */
  rsvpQuestions?: RsvpQuestion[];
};
