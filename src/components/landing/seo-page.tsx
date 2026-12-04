import Link from "next/link";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, Sparkle } from "@/components/icons";
import { Eyebrow } from "@/components/landing/bits";

// Bouwstenen voor de inhoudelijke landingspagina's (/digitale-trouwkaart, /save-the-date, /rsvp-bruiloft).
// Alle tekst staat direct in de HTML en is zichtbaar zonder scroll-animatie, ook de H1.
// Gebruik hier geen <header>: .brand-wine geeft dat element een eigen achtergrond.

export const H2 = "font-serif text-4xl leading-[1.08] font-medium sm:text-5xl";
export const H3 = "font-serif text-2xl leading-snug font-medium sm:text-3xl";
export const TEXT = "mt-5 leading-relaxed text-ink/75";
export const INLINE_LINK = "font-medium text-forest underline underline-offset-4";

export function SeoHero({
  crumb,
  eyebrow,
  title,
  intro,
  primary,
  secondary,
  note,
  visual,
}: {
  crumb: string;
  eyebrow: string;
  title: string;
  /** Eerste alinea: geeft meteen antwoord op de zoekvraag. */
  intro: React.ReactNode;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
  note?: React.ReactNode;
  visual: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-6 pt-28 pb-16 lg:px-10 lg:pt-36 lg:pb-24">
      <nav aria-label="Kruimelpad" className="text-sm text-ink/65">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="underline-offset-4 hover:text-ink hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="font-medium text-ink">
            {crumb}
          </li>
        </ol>
      </nav>

      <div className="mt-8 grid items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-5 font-serif text-5xl leading-[1.04] font-medium text-balance sm:text-6xl">{title}</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/80">{intro}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={primary.href}
              className="cta inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-forest px-7 py-3.5 font-semibold text-paper transition"
            >
              {primary.label} <ChevronRightIcon width={16} height={16} className="shrink-0" />
            </Link>
            {secondary && (
              <a
                href={secondary.href}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-forest/30 px-6 py-3 font-medium text-forest transition hover:bg-sage/60"
              >
                {secondary.label}
              </a>
            )}
          </div>
          {note && <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/65">{note}</p>}
        </div>
        <div>{visual}</div>
      </div>
    </div>
  );
}

/** Inhoudsopgave met ankerlinks. */
export function Toc({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="Op deze pagina" className="border-y border-line bg-paper/70 px-6 py-6">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-semibold">Op deze pagina</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {items.map((i) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                className="inline-flex min-h-10 items-center rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium text-forest transition hover:bg-sage/60"
              >
                {i.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

/** Eén onderdeel met een H2. `tone` wisselt de achtergrond af. */
export function Section({
  id,
  title,
  tone = "plain",
  wide = false,
  children,
}: {
  id: string;
  title: string;
  tone?: "plain" | "paper" | "sage";
  wide?: boolean;
  children: React.ReactNode;
}) {
  const bg = tone === "paper" ? "border-y border-line/70 bg-paper" : tone === "sage" ? "bg-sage/60" : "";
  return (
    <section aria-labelledby={id} className={`px-6 py-16 lg:py-24 ${bg}`}>
      <div className={`mx-auto ${wide ? "max-w-5xl" : "max-w-3xl"}`}>
        <h2 id={id} className={`scroll-mt-28 ${H2}`}>
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

export function CheckList({ items, className = "mt-6" }: { items: React.ReactNode[]; className?: string }) {
  return (
    <ul className={`space-y-3 ${className}`}>
      {items.map((t, i) => (
        <li key={i} className="flex gap-3 leading-relaxed">
          <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-sage text-forest">
            <CheckIcon width={11} height={11} />
          </span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/** Kaarten met een H3 en korte uitleg, bijvoorbeeld stappen. */
export function Cards({ items, columns = 2 }: { items: { title: string; text: React.ReactNode }[]; columns?: 2 | 3 }) {
  return (
    <ul className={`mt-8 grid gap-4 ${columns === 3 ? "md:grid-cols-3" : "sm:grid-cols-2"}`}>
      {items.map((c) => (
        <li key={c.title} className="card p-6">
          <h3 className="font-serif text-2xl leading-tight font-medium">{c.title}</h3>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/70">{c.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** Voorbeeldteksten die bezoekers kunnen overnemen. */
export function ExampleTexts({ items }: { items: { title: string; text: string }[] }) {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      {items.map((e) => (
        <figure key={e.title} className="card p-6">
          <figcaption>
            <h3 className="font-serif text-2xl leading-tight font-medium">{e.title}</h3>
          </figcaption>
          <blockquote className="mt-4 border-l-2 border-clay/60 pl-4 leading-relaxed whitespace-pre-line text-ink/80">
            {e.text}
          </blockquote>
        </figure>
      ))}
    </div>
  );
}

/** Zichtbare veelgestelde vragen. Dezelfde lijst gaat ook naar de structured data. */
export function Faq({ items, title = "Veelgestelde vragen" }: { items: { q: string; a: string }[]; title?: string }) {
  return (
    <Section id="vragen" title={title}>
      <div className="mt-8 divide-y divide-line border-y border-line">
        {items.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer items-center justify-between gap-4">
              <h3 className="font-serif text-2xl leading-snug font-medium">{f.q}</h3>
              <ChevronDownIcon width={20} height={20} className="shrink-0 text-clay transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 leading-relaxed text-ink/75">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

/** Interne links naar de andere pagina's, met een duidelijke ankertekst. */
export function RelatedPages({ items }: { items: { href: string; title: string; text: string }[] }) {
  return (
    <aside aria-labelledby="verder-lezen" className="bg-paper px-6 py-16 lg:py-20">
      <div className="mx-auto max-w-5xl">
        <p id="verder-lezen" className="eyebrow flex items-center gap-2 text-clay">
          Verder lezen <Sparkle width={9} height={9} />
        </p>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {items.map((i) => (
            <li key={i.href}>
              <Link href={i.href} className="card flex h-full flex-col p-6 transition hover:bg-sage/40">
                <span className="font-serif text-2xl leading-tight font-medium">{i.title}</span>
                <span className="mt-2 text-sm leading-relaxed text-ink/70">{i.text}</span>
                <span aria-hidden className="mt-auto pt-4 text-sm font-medium text-forest">
                  Lees verder →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
