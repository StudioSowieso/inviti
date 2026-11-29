import type { Metadata } from "next";
import { ExtraInvitationPage } from "../extra-page";

export const metadata: Metadata = { title: "After Wedding maken — Proost Mee" };

export default function AfterWeddingPage() {
  return <ExtraInvitationPage kind="after_wedding" />;
}
