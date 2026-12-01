/** Herkent dezelfde gast bij het importeren: op e-mailadres of telefoonnummer, of op naam als een van beide geen e-mailadres heeft. */

export type MatchGuest = { first_name: string; last_name: string | null; email: string | null; phone?: string | null };

const clean = (s: string | null | undefined) =>
  (s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export const emailKey = (e: string | null | undefined) => (e ?? "").trim().toLowerCase();
export const nameKey = (g: MatchGuest) => clean(`${g.first_name} ${g.last_name ?? ""}`);

/** Alleen cijfers, met +31 / 0031 gelijkgetrokken met 0. Te korte nummers tellen niet mee. */
export function phoneKey(p: string | null | undefined) {
  let d = (p ?? "").replace(/\D/g, "");
  if (d.startsWith("0031")) d = "0" + d.slice(4);
  else if (d.startsWith("31") && d.length >= 11) d = "0" + d.slice(2);
  return d.length >= 6 ? d : "";
}

/** Zelfde mail of zelfde telefoonnummer → dezelfde gast. Zelfde naam met verschillende mailadressen zijn twee mensen. */
export function sameGuest(a: MatchGuest, b: MatchGuest) {
  const ea = emailKey(a.email);
  const eb = emailKey(b.email);
  if (ea && ea === eb) return true;
  const pa = phoneKey(a.phone);
  if (pa && pa === phoneKey(b.phone)) return true;
  if (ea && eb) return false;
  const na = nameKey(a);
  return !!na && na === nameKey(b);
}

export type Classified<T> = { row: T; kind: "new" | "existing" | "duplicate"; existingIndex: number };

/** Deelt rijen in: nieuw, al in de lijst, of dubbel binnen het bestand zelf (de eerste telt). */
export function classifyRows<T extends MatchGuest>(rows: T[], existing: MatchGuest[]): Classified<T>[] {
  const accepted: T[] = [];
  return rows.map((row) => {
    const existingIndex = existing.findIndex((e) => sameGuest(row, e));
    if (existingIndex >= 0) return { row, kind: "existing" as const, existingIndex };
    if (accepted.some((a) => sameGuest(row, a))) return { row, kind: "duplicate" as const, existingIndex: -1 };
    accepted.push(row);
    return { row, kind: "new" as const, existingIndex: -1 };
  });
}
