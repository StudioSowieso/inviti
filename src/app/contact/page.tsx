import { PageIntro } from "@/components/landing/bits";
import { MarketingShell } from "@/components/landing/marketing-shell";
import { JsonLd } from "@/components/json-ld";
import { CONTACT_EMAIL } from "@/lib/company";
import { publicPageMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/structured-data";
import { ContactForm } from "./contact-form";

export const metadata = publicPageMetadata({
  path: "/contact",
  title: "Contact | Proost Mee",
  description: "Een vraag over Proost Mee? Stuur ons een bericht via het contactformulier, dan reageren we zo snel mogelijk.",
});

export default function ContactPage() {
  return (
    <MarketingShell>
      <JsonLd data={breadcrumb("Contact", "/contact")} />
      <PageIntro eyebrow="Contact" title="Vraag of opmerking?">
        Laat het ons weten. Stuur een bericht via het formulier en we reageren zo snel mogelijk.
      </PageIntro>
      <section className="mx-auto max-w-3xl px-6 pb-28 lg:px-10 lg:pb-40">
        <ContactForm />
        <p className="mt-6 text-sm text-ink/70">
          Liever zelf mailen? Dat kan naar{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-forest underline underline-offset-4">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>
    </MarketingShell>
  );
}
