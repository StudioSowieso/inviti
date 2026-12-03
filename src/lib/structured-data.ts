import { COMPANY } from "@/lib/company";
import { SITE_URL } from "@/lib/site";
import { PRICE_CENTS } from "@/lib/stripe";

// Bewust geen reviews of beoordelingen: die voegen we pas toe als er echte zijn.
// Zodra er socialprofielen zijn: toevoegen als "sameAs" bij de organisatie.

const HOME = `${SITE_URL}/`;
const ORGANIZATION_ID = `${HOME}#organization`;

export const HOME_STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${HOME}#website`,
      url: HOME,
      name: "Proost Mee",
      alternateName: "ProostMee",
      inLanguage: "nl-NL",
      publisher: { "@id": ORGANIZATION_ID },
    },
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      url: HOME,
      name: "Proost Mee",
      legalName: COMPANY.legalName,
      logo: `${SITE_URL}/images/logo.png`,
      email: COMPANY.email,
      vatID: COMPANY.vat,
      address: {
        "@type": "PostalAddress",
        streetAddress: COMPANY.street,
        postalCode: COMPANY.postalCode,
        addressLocality: COMPANY.city,
        addressCountry: "NL",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${HOME}#app`,
      name: "Proost Mee",
      url: HOME,
      description: "Proost Mee, digitale bruiloftsuitnodigingen met online RSVP, een gastenlijst en een wensenlijst.",
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Web",
      inLanguage: "nl-NL",
      publisher: { "@id": ORGANIZATION_ID },
      offers: {
        "@type": "Offer",
        price: (PRICE_CENTS / 100).toFixed(2),
        priceCurrency: "EUR",
        url: `${SITE_URL}/prijzen`,
      },
    },
  ],
};

/** Kruimelpad voor een pagina direct onder de homepage. */
export function breadcrumb(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: HOME },
      { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
    ],
  };
}

/**
 * Structured data voor een inhoudelijke landingspagina: de pagina zelf, het kruimelpad en de vragen.
 * De vragen en antwoorden moeten precies zo zichtbaar op de pagina staan (gebruik dezelfde lijst voor beide).
 * Let op: Google toont sinds mei 2026 geen uitgebreide FAQ-resultaten meer; dit helpt alleen bij het begrijpen
 * van de pagina.
 */
export function seoPageStructuredData({
  path,
  name,
  title,
  description,
  faq,
}: {
  path: string;
  /** Korte naam, ook gebruikt in het kruimelpad. */
  name: string;
  title: string;
  description: string;
  faq: { q: string; a: string }[];
}) {
  const url = `${SITE_URL}${path}`;
  const { itemListElement } = breadcrumb(name, path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        inLanguage: "nl-NL",
        isPartOf: { "@type": "WebSite", "@id": `${HOME}#website`, url: HOME, name: "Proost Mee" },
        publisher: { "@type": "Organization", "@id": ORGANIZATION_ID, url: HOME, name: "Proost Mee" },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        primaryImageOfPage: `${SITE_URL}/images/delen.png`,
      },
      { "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`, itemListElement },
      {
        "@type": "FAQPage",
        "@id": `${url}#vragen`,
        isPartOf: { "@id": `${url}#webpage` },
        mainEntity: faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}
