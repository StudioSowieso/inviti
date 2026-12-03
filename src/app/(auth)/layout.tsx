import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/analytics/cookie-settings-button";
import { CheckIcon, Sparkle } from "@/components/icons";
import { PhoneFrame } from "@/components/landing/phone";
import { ResetClinkLoader } from "@/components/clink-loader";
import { Logo } from "@/components/logo";

// Inlog- en aanmaakpagina's horen niet in zoekmachines.
export const metadata: Metadata = { robots: { index: false, follow: false } };

const POINTS = ["Een uitnodiging die voelt als jullie", "Gastenlijst en groepen op één plek", "Alle RSVP's in één overzicht"];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="brand-wine min-h-dvh lg:grid lg:grid-cols-[1.05fr_1fr]">
      <ResetClinkLoader name="app" />
      {/* Beeldvlak: mobiel bovenaan, desktop links, in dezelfde stijl als de landingspagina */}
      <aside className="relative overflow-hidden bg-olive text-paper lg:min-h-dvh [--logo-accent:#b9c7a4]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.09]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 20%, #fff 0, transparent 40%), radial-gradient(circle at 90% 90%, #fff 0, transparent 35%)",
          }}
        />
        <div className="relative flex h-44 items-end justify-between px-6 pb-6 sm:h-52 lg:h-full lg:flex-col lg:items-start lg:justify-between lg:p-14">
          <Link href="/" aria-label="Proost Mee, terug naar de startpagina" className="block">
            <Logo className="w-32 lg:w-56" tagline />
          </Link>

          <div className="relative z-10 hidden lg:block">
            <p className="eyebrow flex items-center gap-2 text-paper/90!">
              Wedding planner <Sparkle width={9} height={9} />
            </p>
            <h2 className="mt-5 max-w-md font-serif text-5xl leading-[1.05] font-medium">
              Digitale trouwkaart
              <br />
              <span className="italic text-blush">met RSVP</span>
            </h2>
            <ul className="mt-8 space-y-3 text-sm text-paper/80">
              {POINTS.map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="flex size-6 items-center justify-center rounded-full bg-paper/12 text-blush">
                    <CheckIcon width={13} height={13} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Echte uitnodiging in een telefoon, half uit beeld */}
          <div
            aria-hidden
            className="pointer-events-none absolute right-6 -bottom-16 w-28 rotate-[7deg] sm:w-32 lg:right-8 lg:-bottom-28 lg:w-44 xl:w-56"
          >
            <PhoneFrame slugs={["leaf"]} className="w-full" />
          </div>

          <p className="eyebrow hidden text-paper/75! lg:block">Een nieuw hoofdstuk begint met één beslissing</p>
        </div>
      </aside>

      <main className="flex items-start justify-center bg-[#eef1e8] px-6 pt-10 pb-12 lg:items-center lg:px-14">
        <div className="w-full max-w-md">
          {children}
          <p className="mt-8 flex justify-center gap-4 text-xs text-ink/60">
            <Link href="/privacy" className="underline-offset-4 hover:underline">
              Privacyverklaring
            </Link>
            <CookieSettingsButton />
          </p>
        </div>
      </main>
    </div>
  );
}
