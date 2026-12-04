"use client";

import { useEffect, useRef } from "react";
import { WishlistView } from "@/components/invitation/wishlist";
import type { InvitationTheme } from "@/lib/invitation/types";
import type { WishItem } from "@/lib/wishlist";
import { buildWishlistConfig } from "@/lib/wishlist-config";

// Verzonnen voorbeeld met eigen tekeningen. Het is de echte gastweergave, dus het voorbeeld loopt vanzelf mee.
const ITEMS: WishItem[] = [
  { id: "demo-diner", name: "Diner voor twee", description: "", priceCents: 12000, url: "", imageUrl: "", claimId: "demo" },
  { id: "demo-pan", name: "Gietijzeren braadpan", description: "Voor lange zondagen aan tafel.", priceCents: 14900, url: "", imageUrl: "/images/voorbeeld/wens-pan.svg" },
  { id: "demo-koffie", name: "Koffiekoppen", description: "Een set van zes.", priceCents: 4500, url: "", imageUrl: "/images/voorbeeld/wens-koffie.svg" },
];

/** De wensenlijst in een telefoonvoorbeeld, meteen bij de cadeaus. */
export function WishlistDemo({ theme }: { theme: InvitationTheme }) {
  const box = useRef<HTMLDivElement>(null);
  const config = buildWishlistConfig({ partner1: "Emma", partner2: "Finn" }, "Onze cadeauwensen", "Het mooiste cadeau is dat je erbij bent.");

  useEffect(() => {
    const show = () => {
      const wishes = box.current?.querySelector<HTMLElement>('[data-block="wishes"]');
      let scroller = wishes?.parentElement;
      while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
      if (!wishes || !scroller || !scroller.offsetHeight) return;
      // Het voorbeeld is geschaald; reken de gemeten afstand terug naar de ware grootte.
      const scale = scroller.getBoundingClientRect().height / scroller.offsetHeight || 1;
      scroller.scrollTop += (wishes.getBoundingClientRect().top - scroller.getBoundingClientRect().top) / scale;
    };
    // Nog een keer nadat lettertypes en tekeningen zijn geladen.
    const timers = [50, 700, 1800].map((ms) => setTimeout(show, ms));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    // inert: de knoppen in dit voorbeeld doen niets en horen niet in de tabvolgorde.
    <div ref={box} inert className="h-full">
      <WishlistView config={config} theme={theme} items={ITEMS} className="h-full" />
    </div>
  );
}
