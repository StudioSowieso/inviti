import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Pagina niet gevonden — Proost Mee" };

const LINKS = [
  { href: "/zo-werkt-het", label: "Zo werkt het" },
  { href: "/themas", label: "Thema's" },
  { href: "/prijzen", label: "Prijzen" },
  { href: "/inloggen", label: "Inloggen" },
];

/** Nederlandse 404-pagina. Next.js geeft hierbij zelf statuscode 404 en "noindex" mee. */
export default function NotFound() {
  return (
    <main className="brand-wine grid min-h-dvh place-items-center bg-cream px-6 py-16 text-ink">
      <div className="flex max-w-xl flex-col items-center text-center">
        <Link href="/" aria-label="Proost Mee, naar de homepage" className="block text-forest">
          <Logo className="w-44 sm:w-52" />
        </Link>
        <p className="eyebrow mt-14 text-muted">Foutcode 404</p>
        <h1 className="mt-5 font-serif text-5xl leading-[1.05] sm:text-6xl">Deze pagina is niet gevonden</h1>
        <p className="mt-6 max-w-md leading-relaxed text-ink/70">
          De link klopt niet meer of de pagina is verplaatst. Via de homepage kom je weer op weg.
        </p>
        <Link href="/" className="mt-9 rounded-full bg-forest px-7 py-3.5 font-medium text-paper transition hover:bg-forest-deep">
          Naar de homepage
        </Link>
        <nav aria-label="Andere pagina's" className="mt-8">
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="underline underline-offset-4 hover:text-forest-deep">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
