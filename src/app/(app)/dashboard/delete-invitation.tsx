"use client";

import { unstable_isUnrecognizedActionError } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteInvitation } from "@/app/(flow)/uitnodiging/actions";
import { TrashIcon } from "@/components/icons";

/** Prullenbakje bij "Jullie uitnodiging": verwijdert de trouwuitnodiging, zodat je opnieuw kunt beginnen. */
export function DeleteInvitation({ count }: { count: number }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function remove() {
    const what = count > 1 ? `alle ${count} trouwuitnodigingen (voor elke groep)` : "jullie trouwuitnodiging";
    if (
      !window.confirm(
        `Weet je zeker dat je ${what} wilt verwijderen? Teksten, foto's en keuzes zijn dan weg en dit kan niet ongedaan worden gemaakt.\n\nLinks die al verstuurd zijn (ook van de wensenlijst) werken niet totdat jullie een nieuwe uitnodiging hebben gemaakt. De gastenlijst en cadeaus blijven bewaard.`,
      )
    )
      return;
    setError(null);
    start(async () => {
      try {
        const r = await deleteInvitation();
        // Bij succes stuurt de server door naar een lege editor.
        if (r && !r.ok) setError(r.error);
      } catch (e) {
        if (unstable_isUnrecognizedActionError(e)) return window.location.reload();
        throw e;
      }
    });
  }

  return (
    <div className="flex items-center gap-3">
      {error && (
        <p role="alert" className="text-xs text-clay">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={remove}
        disabled={pending}
        aria-label="Uitnodiging verwijderen"
        title="Uitnodiging verwijderen"
        className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-paper text-muted transition hover:bg-sage/60 hover:text-clay disabled:opacity-40"
      >
        <TrashIcon width={16} height={16} />
      </button>
    </div>
  );
}
