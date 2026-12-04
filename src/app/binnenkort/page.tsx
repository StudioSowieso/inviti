import type { Metadata } from "next";
import Link from "next/link";
import { CookieConsent } from "@/components/analytics/cookie-consent";
import { CookieSettingsButton } from "@/components/analytics/cookie-settings-button";
import { Sparkle } from "@/components/icons";
import { Logo } from "@/components/logo";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = {
  robots: { index: false },
  title: "Proost Mee — Binnenkort online",
  description: "Proost Mee: digitale bruiloftsuitnodigingen en RSVP. Binnenkort online.",
};

/** Wordt getoond op elke pagina zolang COMING_SOON=1 staat (zie middleware). */
export default function ComingSoonPage() {
  return (
    <main className="brand-wine relative grid min-h-dvh place-items-center overflow-hidden bg-forest px-6 py-16 text-paper">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.09]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 20%, #fff 0, transparent 40%), radial-gradient(circle at 90% 90%, #fff 0, transparent 35%)",
        }}
      />
      <div className="relative flex max-w-xl flex-col items-center text-center">
        <Logo className="w-48 sm:w-60" tagline />
        <p className="eyebrow mt-14 flex items-center gap-2 text-blush/80">
          Binnenkort online <Sparkle width={9} height={9} />
        </p>
        <h1 className="mt-5 font-serif text-5xl leading-[1.05] font-medium sm:text-6xl">
          Proost
          <br />
          <span className="text-blush italic">op ja.</span>
        </h1>
        <p className="mt-6 max-w-md text-[0.95rem] leading-relaxed text-paper/80">
          We werken aan een plek waar jullie de bruiloftsuitnodiging ontwerpen, jullie gasten uitnodigen en alle reacties
          overzichtelijk bijhouden. Nog even geduld.
        </p>
        <p className="mt-12 text-xs tracking-[0.2em] text-paper/50 uppercase">proostmee.nl</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-paper/80">
          <Link href="/privacy" className="underline-offset-4 hover:underline">
            Privacy en cookies
          </Link>
          <CookieSettingsButton />
        </div>
      </div>
      <CookieConsent />
    </main>
  );
}
