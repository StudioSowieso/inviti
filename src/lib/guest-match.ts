/** Herkent dezelfde gast bij het importeren: op e-mailadres, of op naam als een van beide geen e-mailadres heeft. */

export type MatchGuest = { first_name: string; last_name: string | null; email: string | null };

const clean = (s: string | null | undefined) =>
  (s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export const emailKey = (e: string | null | undefined) => (e ?? "").trim().toLowerCase();
export const nameKey = (g: MatchGuest) => clean(`${g.first_name} ${g.last_name ?? ""}`);

/** Zelfde mail → dezelfde gast. Zelfde naam met verschillende mailadressen zijn twee mensen. */
export function sameGuest(a: MatchGuest, b: MatchGuest) {
  const ea = emailKey(a.email);
  const eb = emailKey(b.email);
  if (ea && eb) return ea === eb;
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
