import { CtaBand, Eyebrow } from "@/components/landing/bits";
import { ComparisonSection, ExampleSection, ExtrasSection, FaqSection, PriceSection, StepsSection, WishlistSection } from "@/components/landing/home-sections";
import { MarketingShell } from "@/components/landing/marketing-shell";
import { OverviewBlock } from "@/components/landing/overview-block";
import { PhoneHero } from "@/components/landing/phone-hero";
import { PRICE_LABEL } from "@/lib/stripe";

export function HomeContent() {
  return (
    <MarketingShell brand="wine">
      <PhoneHero tone="olive" priceLabel={PRICE_LABEL} />

      {/* Het idee */}
      <section className="mx-auto max-w-4xl px-6 py-28 text-center lg:py-40">
        <Eyebrow className="justify-center text-clay">Het idee</Eyebrow>
        <p
          data-words
          className="mt-8 font-serif text-4xl leading-[1.12] font-medium sm:text-5xl lg:text-6xl"
        >
          Een uitnodiging die voelt als het begin van het feest. Mooi om te ontvangen, makkelijk om te beheren.
        </p>
        <p data-reveal className="mx-auto mt-10 max-w-lg leading-relaxed text-ink/70">
          Proost Mee is een online dienst voor digitale bruiloftsuitnodigingen met online RSVP en een gastenlijst.
          Adressen, reacties en dieetwensen bijhouden is veel werk. Bij ons staat alles in jullie eigen dashboard.
        </p>
      </section>

      <ExampleSection />
      <OverviewBlock />
      <StepsSection />
      <ExtrasSection />
      <WishlistSection />
      <ComparisonSection />
      <PriceSection />
      <FaqSection />

      <CtaBand
        text="Maak een account aan en begin vandaag met jullie gastenlijst en huwelijksuitnodiging."
        note={`Gratis uitproberen. Versturen kan voor eenmalig ${PRICE_LABEL}, zonder abonnement.`}
      />
    </MarketingShell>
  );
}
