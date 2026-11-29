import { HomeContent } from "@/components/landing/home-content";
import { publicPageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { HOME_STRUCTURED_DATA } from "@/lib/structured-data";

export const metadata = publicPageMetadata({
  path: "/",
  title: "Digitale uitnodiging bruiloft en RSVP-lijst | Proost Mee",
  description:
    "Maak jullie digitale bruiloftsuitnodiging, beheer de gastenlijst en houd RSVP's bij. Gratis uitproberen, versturen voor eenmalig €99.",
});

export default function Home() {
  return (
    <>
      <JsonLd data={HOME_STRUCTURED_DATA} />
      <HomeContent />
    </>
  );
}
