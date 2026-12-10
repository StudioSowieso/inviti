import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** Is de ingelogde gebruiker admin? De check gebeurt in de database (tabel `admins`). */
export const getIsAdmin = cache(async (): Promise<boolean> => {
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_admin");
  return data === true;
});

const TZ = "Europe/Amsterdam";

export function fmtDateTime(iso: string | null | undefined) {
  if (!iso) return "–";
  return new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TZ,
  }).format(new Date(iso));
}

export function fmtDate(iso: string | null | undefined) {
  if (!iso) return "–";
  return new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: TZ,
  }).format(new Date(iso));
}

/** Hoe lang een account al bestaat, in gewone woorden: "12 dagen", "3 maanden", "1 jaar en 2 maanden". */
export function accountAge(iso: string | null | undefined) {
  if (!iso) return "–";
  const days = Math.floor(Math.max(0, Date.now() - Date.parse(iso)) / 86_400_000);
  if (days < 1) return "vandaag";
  if (days < 31) return `${days} ${days === 1 ? "dag" : "dagen"}`;
  const months = Math.floor(days / 30.44);
  if (months < 12) return `${months} ${months === 1 ? "maand" : "maanden"}`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return `${years} jaar${rest ? ` en ${rest} ${rest === 1 ? "maand" : "maanden"}` : ""}`;
}

/**
 * Tot wanneer we de gegevens mogen bewaren: 12 maanden na de trouwdatum (privacyverklaring art. 8).
 * Zonder trouwdatum is er geen vaste datum; dan beoordeelt de beheerder het zelf.
 */
export function retentionUntil(weddingDate: string | null | undefined): string | null {
  if (!weddingDate) return null;
  const d = new Date(`${weddingDate.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString();
}

export function isPast(iso: string | null | undefined) {
  return !!iso && Date.parse(iso) < Date.now();
}

export function timeAgo(iso: string | null | undefined) {
  if (!iso) return "nooit";
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  if (s < 60) return "zojuist";
  if (s < 3600) return `${Math.floor(s / 60)} min geleden`;
  if (s < 86400) return `${Math.floor(s / 3600)} uur geleden`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d geleden`;
  return fmtDate(iso);
}
