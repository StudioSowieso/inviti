"use client";

import { useState } from "react";
import type { Stage } from "@/components/invitation/invitation-view";
import { PhoneFrame } from "./phone";

/**
 * Eén telefoon die je zelf bedient: hij begint met de gesloten envelop,
 * daarna kun je door de uitnodiging scrollen en de envelop opnieuw bekijken.
 */
export function InteractivePhone({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const [stage, setStage] = useState<Stage>("closed");
  const [replay, setReplay] = useState(0);

  return (
    <figure className={`mx-auto w-full max-w-[max(15rem,min(20rem,36svh))] ${className}`}>
      {/* data-lenis-prevent: het muiswiel scrolt in de telefoon in plaats van de pagina */}
      <div data-lenis-prevent role="group" aria-label={`Voorbeeld van een digitale trouwkaart, thema ${name}`}>
        <PhoneFrame slugs={[slug]} className="w-full" interactive={{ replayKey: replay, onStageChange: setStage }} />
      </div>
      <figcaption className="mt-5 text-center text-sm">
        <span className="block font-medium">Thema {name}</span>
        <span className="mt-1 block text-ink/65" aria-live="polite">
          {stage === "open" ? "Scrol in de telefoon door de uitnodiging." : "Tik op de envelop om hem te openen."}
        </span>
        <button
          type="button"
          onClick={() => setReplay((n) => n + 1)}
          className={`mt-2 min-h-11 px-3 underline underline-offset-4 ${stage === "open" ? "" : "invisible"}`}
        >
          Envelop opnieuw bekijken
        </button>
      </figcaption>
    </figure>
  );
}
