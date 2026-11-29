"use client";

import { OPEN_SETTINGS_EVENT } from "@/lib/consent";

/** Opent de cookiebanner opnieuw, om de keuze te wijzigen of de toestemming in te trekken. */
export function CookieSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}
      className={`cursor-pointer underline-offset-4 hover:underline ${className}`}
    >
      Cookie-instellingen
    </button>
  );
}
