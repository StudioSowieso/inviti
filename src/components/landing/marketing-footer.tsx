import Link from "next/link";
import { CookieSettingsButton } from "@/components/analytics/cookie-settings-button";
import { Logo } from "@/components/logo";
import { COMPANY } from "@/lib/company";

/** Betaalmethoden die in Stripe aanstaan (gecontroleerd 3-12). Logo's: zie public/images/betaalmethoden/BRON.txt. */
const PAYMENT_METHODS = [
  { file: "ideal", label: "iDEAL" },
  { file: "visa", label: "Visa" },
  { file: "mastercard", label: "Mastercard" },
  { file: "apple-pay", label: "Apple Pay" },
  { file: "google-pay", label: "Google Pay" },
  { file: "bancontact", label: "Bancontact" },
];

const COLUMNS = [
  {
    title: "Proost Mee",
    links: [
      { href: "/zo-werkt-het", label: "Zo werkt het" },
      { href: "/themas", label: "Thema's" },
      { href: "/prijzen", label: "Prijzen" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Digitaal trouwen",
    links: [
      { href: "/digitale-trouwkaart", label: "Digitale trouwkaart" },
      { href: "/save-the-date", label: "Save the date" },
      { href: "/rsvp-bruiloft", label: "RSVP bruiloft" },
      { href: "/wensenlijst-bruiloft", label: "Wensenlijst bruiloft" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/account-aanmaken", label: "Aan de slag" },
      { href: "/inloggen", label: "Inloggen" },
    ],
  },
  {
    title: "Juridisch",
    links: [
      { href: "/voorwaarden", label: "Algemene voorwaarden" },
      { href: "/privacy", label: "Privacyverklaring" },
    ],
  },
];

export function MarketingFooter({ brand = "wine" }: { brand?: "classic" | "wine" }) {
  return (
    <footer className="bg-forest text-paper/80">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1fr] lg:gap-8 lg:px-10">
        <div>
          <Logo className="w-44 text-paper" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">
            Digitale bruiloftsuitnodigingen en RSVP, mooi geregeld op één plek.
          </p>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="font-serif text-xl font-medium text-paper">{c.title}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="underline-offset-4 hover:text-paper hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
              {c.title === "Juridisch" && (
                <li>
                  <CookieSettingsButton className="hover:text-paper" />
                </li>
              )}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto max-w-6xl space-y-2 border-t border-paper/15 px-6 py-6 text-sm lg:px-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-3">
          <p className="text-paper/60">Veilig betalen via Stripe:</p>
          <ul className="flex flex-wrap items-center gap-1.5">
            {PAYMENT_METHODS.map((m) => (
              <li key={m.file}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/images/betaalmethoden/${m.file}.svg`}
                  alt={m.label}
                  width={36}
                  height={24}
                  loading="lazy"
                  decoding="async"
                  className="h-6 w-9"
                />
              </li>
            ))}
          </ul>
        </div>
        <p>© {new Date().getFullYear()} Proost Mee. Proost op ja.</p>
        <p className="text-paper/60">
          Proost Mee is een handelsnaam van {COMPANY.legalName} · KvK {COMPANY.kvk} · btw {COMPANY.vat} ·{" "}
          {COMPANY.street}, {COMPANY.postalCode} {COMPANY.city} ·{" "}
          <a href={`mailto:${COMPANY.email}`} className="underline underline-offset-4 hover:text-paper">
            {COMPANY.email}
          </a>
        </p>
      </div>
    </footer>
  );
}
