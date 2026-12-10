"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Maten van de telefoon op ware grootte (inclusief rand): dezelfde verhouding als een echte telefoon. */
const WIDTH = 336;
const HEIGHT = 700;
/** Kleiner dan dit wordt hij onleesbaar; op een heel laag scherm scroll je dan een stukje. */
const MIN_HEIGHT = 448;

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * De telefoon van het live voorbeeld. De inhoud wordt altijd op telefoonformaat opgemaakt en als geheel
 * verkleind tot hij op het scherm past, zodat hij op een laag scherm niet vierkant wordt.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useBeforePaint(() => {
    const el = host.current;
    const card = el?.parentElement;
    if (!el || !card) return;
    function fit() {
      const style = getComputedStyle(el!);
      const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const width = el!.clientWidth - padX;
      if (width <= 0) return; // verborgen
      // Ruimte boven de telefoon: waar de kaart blijft plakken plus alles in de kaart erboven.
      const cardStyle = getComputedStyle(card!);
      const stuckAt = cardStyle.position === "sticky" ? parseFloat(cardStyle.top) || 0 : 0;
      const above = el!.getBoundingClientRect().top - card!.getBoundingClientRect().top;
      const height = Math.max(MIN_HEIGHT, window.innerHeight - stuckAt - above - padY - 12);
      setScale(Math.min(1, width / WIDTH, height / HEIGHT));
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(card);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  return (
    <div ref={host} className="bg-sage/40 px-5 py-4">
      <div className="mx-auto" style={{ width: WIDTH * scale, height: HEIGHT * scale }}>
        <div
          className="no-scrollbar relative overflow-hidden rounded-[2.5rem] border-[7px] border-ink/90 shadow-[0_24px_60px_-24px_rgb(31_36_32/0.5)]"
          style={{ width: WIDTH, height: HEIGHT, transform: `scale(${scale})`, transformOrigin: "top left" }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
