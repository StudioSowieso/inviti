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
      description: "Proost Mee, digitale bruiloftsuitnodigingen met een gastenlijst en RSVP-overzicht.",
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
