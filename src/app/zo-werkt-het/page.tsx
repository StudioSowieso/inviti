import Link from "next/link";
import { CtaBand, Eyebrow } from "@/components/landing/bits";
import { FEATURES, STEPS } from "@/components/landing/content";
import { MarketingShell } from "@/components/landing/marketing-shell";
import { PRICE_LABEL } from "@/lib/stripe";
import { publicPageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { breadcrumb } from "@/lib/structured-data";

export const metadata = publicPageMetadata({
  path: "/zo-werkt-het",
  title: "Zo maak je een online bruiloftsuitnodiging | Proost Mee",
  description:
    "In drie stappen: ontwerp jullie uitnodiging, zet de gastenlijst klaar en verstuur. Daarna volgen jullie alle RSVP's op één plek.",
});

export default function ZoWerktHetPage() {
  return (
    <MarketingShell>
      <JsonLd data={breadcrumb("Zo werkt het", "/zo-werkt-het")} />
      <section>
        <div className="mx-auto grid max-w-6xl gap-14 px-6 pt-36 pb-28 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:px-10 lg:pt-44 lg:pb-40">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <Eyebrow>Zo werkt het</Eyebrow>
            <h1 data-split className="mt-5 font-serif text-5xl leading-[1.04] font-medium sm:text-7xl">
              In drie stappen van idee naar RSVP
            </h1>
            <p data-reveal className="mt-6 max-w-sm leading-relaxed text-ink/70">
              Zo maken jullie een online bruiloftsuitnodiging: ontwerp, gastenlijst, versturen en RSVP. Geen ingewikkelde tools,
              jullie doen wat bij jullie past en Proost Mee houdt het overzicht.
            </p>
          </div>
          <ol className="relative pl-10 sm:pl-14">
            <span aria-hidden className="absolute top-3 bottom-3 left-0 w-px bg-line" />
            <span data-line aria-hidden className="absolute top-3 bottom-3 left-0 w-px bg-clay" />
            {STEPS.map((s) => (
              <li key={s.n} data-reveal className="relative pb-16 last:pb-0">
                <span aria-hidden className="absolute top-3 -left-10 size-2.5 -translate-x-1/2 rounded-full bg-clay sm:-left-14" />
                <span className="font-serif text-6xl leading-none text-clay/80 sm:text-7xl">{s.n}</span>
                <h2 className="mt-4 font-serif text-3xl leading-tight font-medium sm:text-4xl">{s.title}</h2>
                <p className="mt-3 max-w-md leading-relaxed text-ink/70">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative bg-sage/60">
        <div className="relative mx-auto max-w-6xl px-6 py-28 lg:px-10 lg:py-40">
          <Eyebrow>Alles wat jullie nodig hebben</Eyebrow>
          <h2 data-split className="mt-5 max-w-2xl font-serif text-4xl leading-[1.06] font-medium sm:text-6xl">
            Eén plek voor jullie hele bruiloftscommunicatie
          </h2>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.title} data-card className={`card p-7 ${f.link ? "sm:col-span-2 lg:col-span-3" : ""}`}>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blush text-clay">
                  <f.icon width={20} height={20} />
                </span>
                <h3 className="mt-5 font-serif text-2xl leading-tight font-medium">{f.title}</h3>
                <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-ink/70">{f.text}</p>
                {f.link && (
                  <Link href={f.link.href} className="mt-4 inline-block font-medium text-forest underline underline-offset-4">
                    {f.link.label}
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Begin met jullie uitnodiging"
        note={`Ontwerp en plan gratis in de testomgeving. Versturen kan met de volledige versie, eenmalig ${PRICE_LABEL}.`}
      />
    </MarketingShell>
  );
}
