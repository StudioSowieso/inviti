"use client";

import { usePathname, useRouter } from "next/navigation";

/** Kies een groep om het RSVP-overzicht te beperken tot die groep. De keuze staat in de adresbalk (?groep=). */
export function GroupFilter({ groups, value }: { groups: { id: string; name: string }[]; value: string }) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-ink/75">Groep</span>
      <select
        value={value}
        onChange={(e) => router.replace(e.target.value ? `${pathname}?groep=${encodeURIComponent(e.target.value)}` : pathname, { scroll: false })}
        className="field w-auto! py-2! text-sm!"
        aria-label="Filter het RSVP-overzicht op groep"
      >
        <option value="">Alle gasten</option>
        {groups.map((g) => (
          <option key={g.id} value={g.id}>
            {g.name}
          </option>
        ))}
        <option value="geen">Zonder groep</option>
      </select>
    </label>
  );
}
