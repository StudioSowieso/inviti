import { PRICE_LABEL } from "@/lib/stripe";

/**
 * Rekenvoorbeeld voor 100 papieren trouwkaarten op de homepage. Dit is vergelijkende reclame: de cijfers moeten
 * controleerbaar en actueel zijn. Controleer de bronnen minstens elk jaar (PostNL wijzigt de tarieven meestal op
 * 1 januari) en pas dan ook CHECKED_ON aan.
 */
const CHECKED_ON = "29 november 2026";

const CARDS = 100;
/** Kaartje2go, dubbele kaart zonder luxe afwerking, prijs per stuk bij 100 tot 199 stuks, incl. btw. */
const CARD_PRICE = 1.94;
/** Kaartje2go, een pakket binnen Nederland thuisbezorgd. */
const DELIVERY = 4.25;
/** PostNL, brief of kaart binnen Nederland vanaf 1 januari 2027. In 2026 is dat €1,40 en €2,80. */
const POSTAGE_20G = 1.52;
const POSTAGE_50G = 3.04;
const POSTAGE_20G_2026 = 1.4;
const POSTAGE_50G_2026 = 2.8;

const total = (postage: number) => CARDS * (CARD_PRICE + postage) + DELIVERY;

const euro = (amount: number) => `€${amount.toFixed(2).replace(".", ",")}`;
const roundedEuro = (amount: number) => `€${Math.round(amount)}`;

/** Korte samenvatting voor in de vergelijkingstabel. */
export const PAPER_COST_SUMMARY = `${CARDS} kaarten: ongeveer ${roundedEuro(total(POSTAGE_20G))} tot ${roundedEuro(total(POSTAGE_50G))}, met porto. Zie de berekening hieronder.`;

const ROWS: { what: string; detail: string; light: number; heavy: number }[] = [
  {
    what: "Drukken",
    detail: `${CARDS} × ${euro(CARD_PRICE)}, dubbele kaart zonder luxe afwerking`,
    light: CARDS * CARD_PRICE,
    heavy: CARDS * CARD_PRICE,
  },
  { what: "Witte enveloppen", detail: "gratis bij de kaarten", light: 0, heavy: 0 },
  { what: "Kaarten thuisbezorgd", detail: "één pakket", light: DELIVERY, heavy: DELIVERY },
  {
    what: "Porto (PostNL, 2027)",
    detail: `${CARDS} × ${euro(POSTAGE_20G)} tot en met 20 gram, of ${CARDS} × ${euro(POSTAGE_50G)} van 20 tot 50 gram`,
    light: CARDS * POSTAGE_20G,
    heavy: CARDS * POSTAGE_50G,
  },
];

const SOURCES = {
  cards: "https://www.kaartje2go.nl/trouwkaarten/kaart/stijlvolle-witte-trouwkaart-met-grote-eigen-foto-en-datum",
  envelopes: "https://www.kaartje2go.nl/tips/enveloppen",
  delivery: "https://www.kaartje2go.nl/kaarten",
  postage2027: "https://www.postnl.nl/api/assets/blt43aa441bfc1e29f2/bltbbf1c4a1222d298d/tarievenboekje-januari-2027.pdf",
  postage2026: "https://www.postnl.nl/versturen/brief-of-kaart-versturen/hoe-verstuur-ik-een-brief-of-kaart/",
};

function Source({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-4 hover:text-ink">
      {children}
    </a>
  );
}

export function PaperCosts() {
  return (
    <div className="mt-14">
      <h3 className="font-serif text-3xl leading-tight font-medium sm:text-4xl">
        Wat kosten {CARDS} papieren trouwkaarten?
      </h3>
      <p className="mt-4 max-w-2xl leading-relaxed text-ink/75">
        Reken op ongeveer {roundedEuro(total(POSTAGE_20G))} als elke kaart met envelop maximaal 20 gram weegt. Weegt die
        20 tot 50 gram, dan verdubbelt de porto en komen jullie op ongeveer {roundedEuro(total(POSTAGE_50G))}. Weeg daarom
        eerst een proefexemplaar. Ter vergelijking: Proost Mee kost eenmalig {PRICE_LABEL} om te versturen.
      </p>
      <div className="mt-8 overflow-hidden rounded-[1.25rem] border border-line bg-paper">
        <table className="w-full table-fixed text-left text-[0.8rem] leading-relaxed sm:text-[0.95rem]">
          <caption className="sr-only">
            Geschatte kosten van {CARDS} papieren trouwkaarten, per gewicht van kaart met envelop
          </caption>
          <thead className="bg-sage/70">
            <tr>
              <th scope="col" className="w-[46%] p-3 align-bottom font-semibold sm:p-4">
                Kostenpost
              </th>
              <th scope="col" className="p-3 text-right align-bottom font-semibold sm:p-4">
                Tot en met 20 g
              </th>
              <th scope="col" className="p-3 text-right align-bottom font-semibold sm:p-4">
                20 tot 50 g
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ROWS.map((r) => (
              <tr key={r.what} className="align-top">
                <th scope="row" className="p-3 font-semibold sm:p-4">
                  {r.what}
                  <span className="mt-0.5 block text-xs font-normal text-ink/60 sm:text-sm">{r.detail}</span>
                </th>
                <td className="p-3 text-right tabular-nums sm:p-4">{euro(r.light)}</td>
                <td className="p-3 text-right tabular-nums sm:p-4">{euro(r.heavy)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-line font-semibold">
            <tr>
              <th scope="row" className="p-3 sm:p-4">
                Totaal voor {CARDS} kaarten
              </th>
              <td className="p-3 text-right tabular-nums sm:p-4">{euro(total(POSTAGE_20G))}</td>
              <td className="p-3 text-right tabular-nums sm:p-4">{euro(total(POSTAGE_50G))}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-ink/65">
        Dit is een schatting, prijspeil {CHECKED_ON}, inclusief btw waar die geldt. {CARDS} kaarten is genoeg voor {CARDS}{" "}
        adressen, niet per se {CARDS} gasten. Niet meegerekend: hulp van een ontwerper, luxe papier, foliedruk, gekleurde
        enveloppen, extra kaartjes, kortingsacties en post naar het buitenland. Versturen jullie nog in 2026, dan is de porto{" "}
        {euro(POSTAGE_20G_2026)} of {euro(POSTAGE_50G_2026)} per kaart en het totaal {euro(total(POSTAGE_20G_2026))} of{" "}
        {euro(total(POSTAGE_50G_2026))}. Andere drukkers rekenen andere prijzen.
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink/65">
        Bronnen: <Source href={SOURCES.cards}>kaartprijs</Source>, <Source href={SOURCES.envelopes}>enveloppen</Source> en{" "}
        <Source href={SOURCES.delivery}>bezorgkosten</Source> van Kaartje2go;{" "}
        <Source href={SOURCES.postage2027}>PostNL-tarieven 2027</Source> en{" "}
        <Source href={SOURCES.postage2026}>PostNL-tarieven 2026</Source>.
      </p>
    </div>
  );
}
