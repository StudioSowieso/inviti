import { HomeContent } from "@/components/landing/home-content";
import { publicPageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { HOME_STRUCTURED_DATA } from "@/lib/structured-data";

export const metadata = publicPageMetadata({
  path: "/",
  title: "Proost Mee — Digitale bruiloftsuitnodigingen en RSVP",
  description:
    "Ontwerp jullie digitale bruiloftsuitnodiging, beheer de gastenlijst en volg alle RSVP's op één rustige plek.",
});

export default function Home() {
  return (
    <>
      <JsonLd data={HOME_STRUCTURED_DATA} />
      <HomeContent />
    </>
  );
}
