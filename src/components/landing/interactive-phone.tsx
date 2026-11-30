"use client";

import { useState } from "react";
import type { Stage } from "@/components/invitation/invitation-view";
import type { InvitationAnimation } from "@/lib/invitation/types";
import { PhoneFrame } from "./phone";

export type PhoneExample = { slug: string; name: string; animation: Exclude<InvitationAnimation, "none"> };

const TEXT = {
  envelope: { closed: "Tik op de envelop om hem te openen.", again: "Envelop opnieuw bekijken" },
  reveal: { closed: "Tik op de telefoon om de uitnodiging te openen.", again: "Opening opnieuw bekijken" },
} as const;

function Arrow({ direction, onClick }: { direction: "previous" | "next"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "previous" ? "Vorig thema" : "Volgend thema"}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-ink/20 bg-paper text-ink shadow-sm transition-colors hover:bg-ink hover:text-paper sm:size-12"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={direction === "previous" ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
      </svg>
    </button>
  );
}

/**
 * Eén telefoon die je zelf bedient: elk thema begint gesloten, daarna kun je openen en scrollen.
 * Met de pijltjes wissel je van thema; na het laatste thema komt het eerste weer.
 */
export function InteractivePhone({ examples, className = "" }: { examples: PhoneExample[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<Stage>("closed");
  const [replay, setReplay] = useState(0);
  const current = examples[index];
  const text = TEXT[current.animation];

  function go(step: number) {
    setStage("closed");
    setIndex((i) => (i + step + examples.length) % examples.length);
  }

  return (
    <figure className={`-mx-3 sm:mx-0 ${className}`}>
      <div className="flex items-center justify-center gap-2 sm:gap-5">
        <Arrow direction="previous" onClick={() => go(-1)} />
        {/* data-lenis-prevent: het muiswiel scrolt in de telefoon in plaats van de pagina */}
        <div
          data-lenis-prevent
          role="group"
          aria-label={`Voorbeeld van een digitale trouwkaart, thema ${current.name}`}
          className="w-full max-w-[max(15rem,min(20rem,36svh))] min-w-0"
        >
          <PhoneFrame
            slugs={[current.slug]}
            className="w-full"
            interactive={{ animation: current.animation, replayKey: replay, onStageChange: setStage }}
          />
        </div>
        <Arrow direction="next" onClick={() => go(1)} />
      </div>
      <figcaption className="mt-5 text-center text-sm">
        <span className="block font-medium" aria-live="polite">
          Thema {current.name}
        </span>
        <span className="mt-1 block text-ink/65" aria-live="polite">
          {stage === "open" ? "Scrol in de telefoon door de uitnodiging." : text.closed}
        </span>
        <button
          type="button"
          onClick={() => setReplay((n) => n + 1)}
          className={`mt-2 min-h-11 px-3 underline underline-offset-4 ${stage === "open" ? "" : "invisible"}`}
        >
          {text.again}
        </button>
      </figcaption>
    </figure>
  );
}
