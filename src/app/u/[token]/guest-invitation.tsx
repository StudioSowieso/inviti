"use client";

import { useCallback, useState } from "react";
import type { InvitedGuest } from "@/components/invitation/address";
import { InvitationView } from "@/components/invitation/invitation-view";
import type { InvitationConfig, InvitationTheme } from "@/lib/invitation/types";
import { RsvpSheet } from "./rsvp-sheet";

/** De uitnodiging zoals een gast die ziet: de RSVP-knop opent het reactieformulier. */
export function GuestInvitation({
  token,
  config,
  theme,
  guest,
}: {
  token: string;
  config: InvitationConfig;
  theme: InvitationTheme;
  guest: InvitedGuest | null;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <div className="relative h-full">
      <InvitationView config={config} theme={theme} guest={guest} onRsvp={() => setOpen(true)} className="h-full" />
      {open && <RsvpSheet token={token} theme={theme} questions={config.rsvpQuestions ?? []} onClose={close} />}
    </div>
  );
}
