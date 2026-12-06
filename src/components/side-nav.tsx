"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "@/app/(app)/actions";
import {
  ChevronDownIcon,
  GiftIcon,
  HomeIcon,
  ListIcon,
  LogOutIcon,
  PenIcon,
  SendIcon,
  SettingsIcon,
  UserIcon,
  UsersIcon,
} from "./icons";
import { Logo } from "./logo";
import { UpgradeTrigger } from "./trial-banner";

const ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: HomeIcon, ready: true },
  { href: "/gasten", label: "Gasten", icon: UsersIcon, ready: true },
  { href: "/uitnodiging", label: "Uitnodiging", icon: PenIcon, ready: true },
  { href: "/versturen", label: "Versturen", icon: SendIcon, ready: true },
  { href: "/wensenlijst", label: "Wensenlijst", icon: GiftIcon, ready: true },
  { href: "/todo", label: "To do", icon: ListIcon, ready: true },
];

export function SideNav({ isAdmin = false, hasPaid = false }: { isAdmin?: boolean; hasPaid?: boolean }) {
  const pathname = usePathname();
  const all = isAdmin
    ? [...ITEMS, { href: "/admin", label: "Admin", icon: SettingsIcon, ready: true }]
    : ITEMS;
  // Versturen is alleen voor betalers: voor anderen lichter en niet klikbaar.
  const items = all.map((i) => (i.href === "/versturen" && !hasPaid ? { ...i, ready: false } : i));

  return (
    <nav className="sticky top-[calc(1rem_+_var(--banner-h,0px))] hidden h-[calc(100dvh_-_2rem_-_var(--banner-h,0px))] w-28 shrink-0 flex-col items-center rounded-[1.75rem] border border-line bg-paper py-6 lg:flex">
      <Link
        href="/dashboard"
        className="flex flex-col items-center gap-1 text-ink"
        aria-label="Proost Mee"
      >
        <Logo stacked className="w-[5.2rem]" />
      </Link>

      <ul className="mt-10 flex flex-col gap-2">
        {items.map(({ href, label, icon: Icon, ready }) => {
          const active = ready && pathname.startsWith(href);
          return (
            <li key={label}>
              {ready ? (
                <Link
                  href={href}
                  className={`flex w-[5.5rem] flex-col items-center gap-1.5 rounded-2xl py-3 text-[0.6rem] tracking-[0.08em] uppercase transition ${
                    active ? "bg-forest text-paper" : "text-muted hover:bg-cream hover:text-ink"
                  }`}
                >
                  <Icon width={19} height={19} />
                  {label}
                </Link>
              ) : (
                <UpgradeTrigger
                  title="Beschikbaar na aankoop"
                  className="flex w-[5.5rem] cursor-pointer flex-col items-center gap-1.5 rounded-2xl py-3 text-[0.6rem] tracking-[0.08em] text-muted/60 uppercase transition hover:bg-cream hover:text-ink"
                >
                  <Icon width={19} height={19} />
                  {label}
                </UpgradeTrigger>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// Op mobiel: vaste balk onderaan met de drie hoofditems; de rest zit achter "Meer".
const MOBILE_PRIMARY = ["/dashboard", "/gasten", "/uitnodiging"];

export function MobileNav({ isAdmin = false, hasPaid = false }: { isAdmin?: boolean; hasPaid?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Sluit het uitklapveld na het navigeren en met Escape.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const all = isAdmin
    ? [...ITEMS, { href: "/admin", label: "Admin", icon: SettingsIcon, ready: true }]
    : ITEMS;
  const items = all.map((i) => (i.href === "/versturen" && !hasPaid ? { ...i, ready: false } : i));
  const primary = items.filter((i) => MOBILE_PRIMARY.includes(i.href));
  const more = items.filter((i) => !MOBILE_PRIMARY.includes(i.href));
  const accountActive = pathname.startsWith("/instellingen");
  const moreActive = accountActive || more.some((i) => i.ready && pathname.startsWith(i.href));

  const tab = (active: boolean) =>
    `flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-[0.62rem] tracking-[0.06em] uppercase transition ${
      active ? "bg-forest text-paper" : "text-muted"
    }`;
  const row = (active: boolean) =>
    `flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
      active ? "bg-forest text-paper" : "text-ink hover:bg-cream"
    }`;

  return (
    <div className="lg:hidden">
      {open && (
        <button
          type="button"
          aria-label="Menu sluiten"
          className="fixed inset-0 z-30 bg-ink/30"
          onClick={() => setOpen(false)}
        />
      )}

      <nav
        aria-label="Hoofdmenu"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)]"
      >
        {open && (
          <div id="mobile-more" className="mx-3 mt-3 mb-1 rounded-2xl border border-line bg-paper p-1.5">
            <ul>
              {more.map(({ href, label, icon: Icon, ready }) => (
                <li key={label}>
                  {ready ? (
                    <Link href={href} className={row(pathname.startsWith(href))}>
                      <Icon width={19} height={19} />
                      {label}
                    </Link>
                  ) : (
                    <UpgradeTrigger title="Beschikbaar na aankoop" className={`${row(false)} text-muted/60`}>
                      <Icon width={19} height={19} />
                      {label}
                    </UpgradeTrigger>
                  )}
                </li>
              ))}
              <li>
                <Link href="/instellingen" className={row(accountActive)}>
                  <UserIcon width={19} height={19} />
                  Account
                </Link>
              </li>
              <li className="mt-1 border-t border-line pt-1">
                <form action={signOut}>
                  <button type="submit" className={`${row(false)} text-clay`}>
                    <LogOutIcon width={19} height={19} />
                    Uitloggen
                  </button>
                </form>
              </li>
            </ul>
          </div>
        )}

        <ul className="flex gap-1 px-2 py-2">
          {primary.map(({ href, label, icon: Icon }) => (
            <li key={label} className="flex flex-1">
              <Link href={href} className={tab(pathname.startsWith(href))}>
                <Icon width={20} height={20} />
                {label}
              </Link>
            </li>
          ))}
          <li className="flex flex-1">
            <button
              type="button"
              aria-expanded={open}
              aria-controls="mobile-more"
              onClick={() => setOpen((o) => !o)}
              className={tab(moreActive || open)}
            >
              <ChevronDownIcon width={20} height={20} className={open ? "" : "rotate-180"} />
              Meer
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
