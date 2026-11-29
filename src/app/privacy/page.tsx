import type { Metadata } from "next";
import Link from "next/link";
import { CookieConsent } from "@/components/analytics/cookie-consent";
import { CookieSettingsButton } from "@/components/analytics/cookie-settings-button";
import { COMPANY, PRIVACY_UPDATED } from "@/lib/company";

export const metadata: Metadata = {
  title: "Privacy en cookies — Proost Mee",
  description: "Welke gegevens en cookies Proost Mee op deze website gebruikt en welke rechten je hebt.",
};

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-10 scroll-mt-6">
      <h2 className="font-serif text-2xl font-medium">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

/** Beknopte verklaring voor de coming-soonsite. Bij de livegang komt de volledige privacyverklaring ervoor in de plaats. */
export default function PrivacyPage() {
  const mail = (
    <a href={`mailto:${COMPANY.email}`} className="underline underline-offset-4">
      {COMPANY.email}
    </a>
  );
  return (
    <main className="mx-auto max-w-2xl px-6 pt-10 pb-96 text-[0.95rem] leading-relaxed text-ink">
      <Link href="/" className="text-sm underline underline-offset-4">
        Terug naar de startpagina
      </Link>
      <h1 className="mt-8 font-serif text-4xl leading-tight font-medium">Privacy en cookies</h1>
      <p className="mt-3 text-sm text-muted">Laatst bijgewerkt: {PRIVACY_UPDATED}</p>
      <p className="mt-4">
        Deze verklaring gaat over de website proostmee.nl zoals die nu online staat, als aankondiging. Je kunt hier nog
        geen account maken of iets kopen.
      </p>

      <Section title="Wie is verantwoordelijk">
        <p>
          {COMPANY.legalName} (handelsnaam {COMPANY.tradeName}), {COMPANY.street}, {COMPANY.postalCode} {COMPANY.city},{" "}
          {COMPANY.country}. KvK-nummer {COMPANY.kvk}. Vragen over privacy? Mail naar {mail}.
        </p>
      </Section>

      <Section title="Welke gegevens we gebruiken en waarom">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Technische gegevens</strong>, zoals je IP-adres, browser- en apparaatgegevens, het tijdstip en de
            opgevraagde pagina: om de website te tonen en te beveiligen. Grondslag: gerechtvaardigd belang.
          </li>
          <li>
            <strong>Websitestatistieken</strong>: om te meten hoe de website wordt gebruikt en hem te verbeteren. Alleen
            met jouw toestemming.
          </li>
          <li>
            <strong>Contact</strong>: wat je ons mailt, om je vraag te beantwoorden. Grondslag: gerechtvaardigd belang.
          </li>
        </ul>
      </Section>

      <Section title="Cookies" id="cookies">
        <p>
          <strong>Noodzakelijk.</strong> De cookie <strong>pm_consent</strong> onthoudt je cookiekeuze en wanneer je die
          maakte. We bewaren hem 6 maanden.
        </p>
        <p>
          <strong>Statistieken, alleen met jouw toestemming.</strong> Pas als je op Accepteren klikt, laden we Google Tag
          Manager en daarmee Google Analytics. Weiger je of kies je niets, dan laden we die niet. Google Analytics plaatst
          dan de cookies <strong>_ga</strong> en <strong>_ga_</strong> gevolgd door een code, om bezoekers en bezoeken te
          onderscheiden (maximaal 2 jaar). We verwerken hiermee onder meer een uniek cookienummer, de bekeken pagina&apos;s
          en tijdstippen, de pagina waar je vandaan komt, gegevens over je apparaat en browser en je geschatte locatie.
          Je IP-adres wordt naar Google gestuurd om de verbinding te maken. Advertentiecookies gebruiken we niet.
        </p>
        <p>
          <strong>Je keuze wijzigen of intrekken</strong> kan altijd. Trek je je toestemming in, dan stoppen we met meten
          en verwijderen we de cookies van Google Analytics uit je browser. Na 6 maanden vragen we je opnieuw om een
          keuze. Wijzig je keuze hier: <CookieSettingsButton className="font-medium underline" />
        </p>
      </Section>

      <Section title="Met wie we gegevens delen">
        <p>
          Vercel verzorgt de hosting van de website. Google levert Google Tag Manager en Google Analytics, alleen met jouw
          toestemming. Deze partijen kunnen gegevens ook buiten de EU verwerken, bijvoorbeeld in de Verenigde Staten.
          Daarvoor gelden waarborgen zoals het EU-US Data Privacy Framework of standaardcontractbepalingen. Verder delen
          we gegevens alleen als de wet dat vraagt.
        </p>
      </Section>

      <Section title="Hoe lang we gegevens bewaren">
        <p>
          Gegevens voor websitestatistieken bewaren we niet langer dan 14 maanden. Technische gegevens en e-mails bewaren
          we niet langer dan nodig is.
        </p>
      </Section>

      <Section title="Je rechten">
        <p>
          Je hebt recht op inzage, correctie, verwijdering en beperking van je gegevens, op bezwaar en op overdracht van
          je gegevens. Gegeven toestemming kun je altijd intrekken. Mail daarvoor naar {mail}. Je krijgt binnen een maand
          antwoord. Je kunt ook een klacht indienen bij de Autoriteit Persoonsgegevens
          (autoriteitpersoonsgegevens.nl).
        </p>
      </Section>
      <CookieConsent />
    </main>
  );
}
