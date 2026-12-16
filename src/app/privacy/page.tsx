import { LegalList, LegalPage, LegalSection, MailLink } from "@/components/landing/legal-page";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/analytics/cookie-settings-button";
import { COMPANY, PRIVACY_UPDATED } from "@/lib/company";
import { publicPageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { breadcrumb } from "@/lib/structured-data";

export const metadata = publicPageMetadata({
  path: "/privacy",
  title: "Privacyverklaring | Proost Mee",
  description:
    "Lees welke gegevens Proost Mee verwerkt, waarom, met wie we ze delen, hoe lang we ze bewaren en welke rechten je over je gegevens hebt.",
});

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title="Privacyverklaring"
      updated={PRIVACY_UPDATED}
      intro="Welke gegevens wij van jou en je gasten verwerken, waarom, met wie we ze delen, hoe lang we ze bewaren en wat je zelf kunt regelen."
    >
      <JsonLd data={breadcrumb("Privacyverklaring", "/privacy")} />
      <LegalSection title="1. Wie is verantwoordelijk">
        <p>
          {COMPANY.legalName} (handelsnaam {COMPANY.tradeName}), {COMPANY.street}, {COMPANY.postalCode} {COMPANY.city},{" "}
          {COMPANY.country}. KvK-nummer {COMPANY.kvk}. Vragen over privacy? Mail naar{" "}
          <MailLink email={COMPANY.email} />.
        </p>
        <LegalList>
          <li>
            <strong>Jouw gegevens</strong> (account, betaling, gebruik van de website): hiervoor zijn wij de
            verwerkingsverantwoordelijke.
          </li>
          <li>
            <strong>De gegevens van je gasten</strong> (de gastenlijst en hun reacties): hiervoor ben jij de
            verwerkingsverantwoordelijke. Wij verwerken ze in jouw opdracht en alleen om de dienst voor jou uit te
            voeren (verwerker). Voor deze verwerking gelden de afspraken in artikel 11 van onze{" "}
            <Link href="/voorwaarden" className="text-forest underline underline-offset-4">
              algemene voorwaarden
            </Link>
            . Een aparte verwerkersovereenkomst sturen we je op verzoek.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="2. Welke gegevens we verwerken">
        <LegalList>
          <li>
            <strong>Account:</strong> je naam, de naam van je partner, je e-mailadres en de datum van de bruiloft.
            Je logt in met een code of link per e-mail; wij slaan geen wachtwoord van je op.
          </li>
          <li>
            <strong>Je uitnodiging en wensenlijst:</strong> thema, teksten, datums, locaties, cadeauwensen en foto&apos;s die je
            zelf toevoegt. Laat je de gegevens van een artikel ophalen, dan bezoekt onze server de pagina achter die link
            en bewaren we een kopie van de productfoto.
          </li>
          <li>
            <strong>Cadeau afvinken op een wensenlijst:</strong> het e-mailadres dat je als gast invult. Het bruidspaar
            krijgt dit niet te zien en ziet alleen dat het cadeau is afgevinkt. We bewaren het tot het vinkje wordt
            weggehaald of het cadeau, de wensenlijst of het account wordt verwijderd. Je browser onthoudt dat jij het
            vinkje zette, zodat je het kunt terugdraaien.
          </li>
          <li>
            <strong>Je gastenlijst:</strong> namen, e-mailadressen, telefoonnummers, of iemand een +1 meeneemt,
            dieetwensen, groepen en de reactie (RSVP) van je gasten. Dieetwensen kunnen soms iets zeggen over gezondheid
            of geloof. Neem alleen op wat nodig is en wat je gasten zelf aan jou doorgeven.
          </li>
          <li>
            <strong>Reacties van gasten:</strong> als een gast via de uitnodigingslink reageert, verwerken wij die
            reactie (komt wel of niet, eventuele +1 en dieetwens) en het tijdstip van reageren.
          </li>
          <li>
            <strong>Je betaling:</strong> het bedrag, de datum en het betaalnummer van Stripe. Je kaart- of
            bankgegevens zien wij niet.
          </li>
          <li>
            <strong>Technische gegevens:</strong> je IP-adres, apparaat- en browsergegevens en foutmeldingen, voor de
            beveiliging en om de dienst te laten werken.
          </li>
          <li>
            <strong>Websitestatistieken:</strong> alleen als je daarvoor toestemming geeft, zie artikel 7.
          </li>
          <li>
            <strong>Contact:</strong> wat je ons stuurt als je ons mailt, zoals je naam, e-mailadres en je bericht.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="3. Waarom we ze verwerken, en op welke grondslag">
        <LegalList>
          <li>
            Om je account, je uitnodiging, je gastenlijst en de RSVP-functie te laten werken, en om je aankoop uit te
            voeren: <em>uitvoering van de overeenkomst</em>.
          </li>
          <li>
            Om je betaling te verwerken en een aankoop te kunnen terugvinden, en voor de fiscale administratie:{" "}
            <em>uitvoering van de overeenkomst</em> en <em>wettelijke verplichting</em>.
          </li>
          <li>
            Om de dienst te beveiligen, misbruik en fraude tegen te gaan en storingen op te lossen:{" "}
            <em>gerechtvaardigd belang</em> van ons bij een veilige en werkende dienst.
          </li>
          <li>
            Om vragen en klachten te beantwoorden: <em>gerechtvaardigd belang</em> en <em>uitvoering van de
            overeenkomst</em>.
          </li>
          <li>
            Om te meten hoe de website wordt gebruikt en om hem te verbeteren: <em>toestemming</em>. Die kun je op elk
            moment intrekken.
          </li>
        </LegalList>
        <p>
          We gebruiken je gegevens niet voor reclame, we verkopen ze niet door en we nemen geen besluiten die alleen op
          geautomatiseerde verwerking zijn gebaseerd en jou merkbaar raken.
        </p>
      </LegalSection>

      <LegalSection title="4. Je gasten en je uitnodigingen">
        <LegalList>
          <li>
            Jij kiest welke gasten je toevoegt en jij verstuurt de uitnodigingen zelf, via je eigen e-mail, WhatsApp of een
            andere weg. Wij versturen niets namens jou. Dat betekent ook dat jij bepaalt wie een uitnodiging
            krijgt.
          </li>
          <li>
            Zorg dat je gasten weten dat je hun gegevens gebruikt om ze uit te nodigen en dat je ze in{" "}
            {COMPANY.tradeName} zet. Voor de gegevens van je gasten ben jij verantwoordelijk.
          </li>
          <li>
            Een persoonlijke uitnodigingslink geeft alleen toegang tot die ene uitnodiging en de reactie van die gast.
            De links naar een Save the Date of After Wedding tonen alleen die pagina; reageren kan daar niet.
            Deel zo&apos;n link alleen met de gast voor wie hij bedoeld is. Met een groepslink kan iemand die de voor- en
            achternaam van een groepslid typt, voor die persoon reageren zolang er nog niet is gereageerd. Hij of zij
            ziet dan de voornaam en de naam van een eventuele +1, maar geen contactgegevens of dieetwensen. Deel een
            groepslink alleen binnen die groep.
          </li>
          <li>
            Wil een gast inzage in of verwijdering van zijn gegevens? Dan verwijst hij of zij naar jou door. Wij helpen
            jou daar redelijkerwijs bij.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="5. Met wie we gegevens delen">
        <p>We werken met de volgende partijen die gegevens voor ons verwerken. Met hen hebben we afspraken over de verwerking en beveiliging:</p>
        <LegalList>
          <li>Supabase: database, inloggen en opslag van foto&apos;s. De gegevens staan in de EU (Frankfurt).</li>
          <li>
            Resend: het versturen van e-mails van ons aan jou, zoals je inlogcode of inloglink, en het doorsturen van
            berichten via ons contactformulier. De e-mails worden verstuurd vanuit de EU (Ierland).
          </li>
          <li>Vercel: hosting van de website, uitgevoerd vanuit de EU (Frankfurt).</li>
          <li>
            Cloudflare (Turnstile): controle bij inloggen en account aanmaken of je een mens bent, om misbruik door
            bots tegen te gaan. Cloudflare ontvangt daarbij je IP-adres en gegevens over je browser en apparaat.
          </li>
          <li>Stripe: het verwerken van betalingen. Stripe is voor de betaling zelf ook zelf verantwoordelijk, zie de privacyverklaring van Stripe.</li>
          <li>
            Google (Google Fonts): de lettertypes van de uitnodigingen en voorbeelden worden vanaf servers van Google
            geladen. Google ontvangt daarbij je IP-adres en browsergegevens. Hiervoor worden geen cookies geplaatst.
          </li>
          <li>Sanity: het beheer van de thema&apos;s voor uitnodigingen. Hier staan geen persoonsgegevens in.</li>
          <li>Google (Google Tag Manager en Google Analytics): websitestatistieken, alleen met jouw toestemming, zie artikel 7.</li>
        </LegalList>
        <p>
          Verder delen wij gegevens alleen met derden als dat wettelijk verplicht is, bijvoorbeeld op vordering van een
          overheidsinstantie, of als jij daar zelf toestemming voor geeft.
        </p>
      </LegalSection>

      <LegalSection title="6. Doorgifte buiten de EU">
        <p>
          Sommige partijen, zoals Stripe, Vercel, Resend, Cloudflare en Google, zijn of hebben onderdelen gevestigd buiten de EU, bijvoorbeeld
          in de Verenigde Staten. Wij sluiten alleen gegevens door als daar passende waarborgen voor zijn, zoals een
          adequaatheidsbesluit van de Europese Commissie (waaronder het EU-US Data Privacy Framework) of de
          standaardcontractbepalingen.
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="7. Cookies en websitestatistieken">
        <p>
          Cookies en vergelijkbare technieken zijn kleine stukjes informatie die in je browser worden bewaard. We gebruiken
          twee soorten.
        </p>
        <p>
          <strong>Noodzakelijk.</strong> Deze zijn nodig om de website en de dienst te laten werken. Hiervoor is geen
          toestemming nodig.
        </p>
        <LegalList>
          <li>
            <strong>pm_consent</strong> (van ons): onthoudt je cookiekeuze en wanneer je die maakte. Bewaartermijn: 6
            maanden.
          </li>
          <li>
            <strong>Cookies waarvan de naam met sb- begint</strong> (inloggen via Supabase): houden je ingelogd. Ze
            verlopen als je uitlogt of na hun geldigheidsduur.
          </li>
          <li>
            <strong>Tijdelijke opslag pm-loader</strong> (van ons): onthoudt dat je de laadanimatie al hebt gezien.
            Verdwijnt als je het tabblad sluit.
          </li>
          <li>
            <strong>Betaalcookies van Stripe:</strong> bij het afrekenen kan Stripe cookies plaatsen om de betaling te
            verwerken en fraude tegen te gaan. Zie de cookie-informatie van Stripe.
          </li>
        </LegalList>
        <p>
          <strong>Statistieken, alleen met jouw toestemming.</strong> Pas als je op Accepteren klikt, laden we Google Tag
          Manager en daarmee Google Analytics. Weiger je of kies je niets, dan laden we die niet. We meten alleen op onze
          openbare pagina&apos;s, op de pagina&apos;s om in te loggen en een account aan te maken en op de korte
          bedankpagina na een betaling, niet op uitnodigingen van gasten of in je account.
        </p>
        <LegalList>
          <li>
            <strong>_ga en _ga_ gevolgd door een code</strong> (Google Analytics): onderscheiden bezoekers en bezoeken.
            Bewaartermijn: maximaal 2 jaar.
          </li>
          <li>
            We verwerken hiermee onder meer een uniek cookienummer, de bekeken pagina&apos;s en tijdstippen, de pagina
            waar je vandaan komt, gegevens over je apparaat en browser en je geschatte locatie. Je IP-adres wordt naar
            Google gestuurd om de verbinding te maken.
          </li>
          <li>
            Koop je de volledige versie, dan melden we op de bedankpagina ook de aankoop aan Google Analytics: het
            bedrag, de munt, wat je kocht en het betaalnummer van Stripe. Je naam, e-mailadres en gastgegevens sturen
            we niet mee. Om de aankoop niet twee keer te melden, bewaart je browser dat betaalnummer.
          </li>
          <li>
            We gebruiken geen advertentiecookies. Toestemming voor advertentieopslag en gepersonaliseerde advertenties
            staat altijd uit.
          </li>
        </LegalList>
        <p>
          <strong>Je keuze wijzigen of intrekken</strong> kan altijd, via de knop &ldquo;Cookie-instellingen&rdquo;
          onderaan onze openbare pagina&apos;s en de inlogpagina&apos;s. Trek je je toestemming in, dan stoppen we met
          meten en verwijderen we de cookies van Google Analytics uit je browser. Na 6 maanden vragen we je opnieuw om een
          keuze. Wijzig je keuze hier: <CookieSettingsButton className="font-medium text-forest underline" />
        </p>
      </LegalSection>

      <LegalSection title="8. Hoe lang we gegevens bewaren">
        <LegalList>
          <li>
            Je account en de gegevens die je invoert, waaronder die van je gasten, bewaren we uiterlijk 12 maanden na de
            trouwdatum die je hebt ingevuld. Daarna verwijderen of anonimiseren we ze.
          </li>
          <li>Wil je dat we je account en alle gegevens eerder verwijderen? Mail ons, dan doen we dat.</li>
          <li>Gegevens over je betaling bewaren we 7 jaar, omdat de fiscale wetgeving dat van ons vraagt.</li>
          <li>
            Technische meldingen en foutmeldingen bewaren we niet langer dan nodig is om problemen te onderzoeken en op
            te lossen.
          </li>
          <li>Berichten die je ons mailt bewaren we zolang dat nodig is om je vraag af te handelen.</li>
          <li>Gegevens voor websitestatistieken bewaren we niet langer dan 14 maanden.</li>
        </LegalList>
      </LegalSection>

      <LegalSection title="9. Je rechten">
        <p>
          Je hebt het recht op inzage in je gegevens, op correctie, verwijdering of beperking ervan, op bezwaar tegen een
          verwerking en op overdracht van je gegevens in een gangbaar formaat. Heb je toestemming gegeven, dan kun je die
          op elk moment intrekken. Intrekken heeft geen gevolgen voor wat daarvoor al is verwerkt.
        </p>
        <p>
          Mail naar <MailLink email={COMPANY.email} />. Om misbruik te voorkomen kunnen wij je vragen om je te
          identificeren. Je krijgt binnen een maand antwoord.
        </p>
        <p>
          Ben je het niet eens met hoe wij met je gegevens omgaan? Dan kun je een klacht indienen bij de Autoriteit
          Persoonsgegevens (autoriteitpersoonsgegevens.nl). We horen graag eerst van je, zodat we het kunnen oplossen.
        </p>
      </LegalSection>

      <LegalSection title="10. Beveiliging en datalekken">
        <LegalList>
          <li>Gegevens worden versleuteld verzonden en opgeslagen op beveiligde servers.</li>
          <li>
            De database is zo ingesteld dat je alleen je eigen gegevens kunt zien. Je logt in zonder wachtwoord, met een
            code of link per e-mail.
          </li>
          <li>
            Alleen beheerders van {COMPANY.tradeName} kunnen gegevens van accounts inzien, en alleen als dat nodig is
            voor ondersteuning, het oplossen van storingen of het tegengaan van misbruik. Ze zien dan je
            accountgegevens, je uitnodigingen en de namen van je gasten met hun reactie, maar geen contactgegevens of
            dieetwensen van je gasten.
          </li>
          <li>Medewerkers en partijen met toegang tot gegevens zijn gebonden aan geheimhouding.</li>
          <li>
            Gaat er toch iets mis met de beveiliging van gegevens, dan melden wij dat waar nodig bij de Autoriteit
            Persoonsgegevens en informeren wij jou zonder onnodige vertraging als het gaat om jouw gegevens.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="11. Minderjarigen">
        <p>
          De dienst is bedoeld voor mensen van 18 jaar en ouder. Wij verwerken niet bewust gegevens van kinderen onder
          de 16 jaar zonder toestemming van hun ouder of voogd. Zet je gegevens van minderjarige gasten in de
          gastenlijst, dan ben jij daarvoor verantwoordelijk.
        </p>
      </LegalSection>

      <LegalSection title="12. Wijzigingen">
        <p>
          We kunnen deze verklaring aanpassen, bijvoorbeeld bij nieuwe functies of nieuwe regelgeving. De nieuwste versie
          staat altijd op deze pagina, met bovenaan de datum van de laatste wijziging. Bij een belangrijke wijziging
          informeren we je ook per e-mail of in de app.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
