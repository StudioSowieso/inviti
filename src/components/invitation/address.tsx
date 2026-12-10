"use client";

import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import type { InvitationConfig } from "@/lib/invitation/types";

/**
 * De adressering op de envelop en de doorkijk, zoals op een echte kaart. Via een persoonlijke link staat er de
 * naam van de genodigde (met eventuele introducé); via een groepslink en in de voorbeelden "Wij gaan trouwen"
 * met de namen van het bruidspaar. Zegels en monogrammen blijven altijd van het bruidspaar: dat is de afzender.
 */

export type InvitedGuest = { firstName: string; plusOne?: string | null };

const GuestContext = createContext<InvitedGuest | null>(null);
export const GuestProvider = GuestContext.Provider;

export type Address = {
  personal: boolean;
  /** Regel boven de namen: "Voor" of "Wij gaan trouwen". */
  eyebrow: string;
  first: string;
  /** Leeg bij een genodigde zonder introducé; laat dan ook "&" of "en" weg. */
  second: string;
};

export function useAddress(config: InvitationConfig): Address {
  const guest = useContext(GuestContext);
  if (guest) return { personal: true, eyebrow: "Voor", first: guest.firstName, second: guest.plusOne ?? "" };
  return { personal: false, eyebrow: "Wij gaan trouwen", first: config.partner1, second: config.partner2 };
}

export const joinNames = (a: Address, separator = "&") => (a.second ? `${a.first} ${separator} ${a.second}` : a.first);

/** Verkleinfactor voor grote letters: 1 tot `chars` tekens in de langste naam, daarboven evenredig kleiner. */
export const fitScale = (a: Address, chars: number) => Math.min(1, chars / Math.max(a.first.length, a.second.length, 1));

/** Kleine regel in hoofdletters boven de namen, voor thema's zonder eigen opmaak daarvoor. */
export function AddressEyebrow({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <p className={`text-[0.6rem] leading-normal tracking-[0.3em] uppercase ${className}`} style={{ opacity: 0.85, ...style }}>
      {children}
    </p>
  );
}
