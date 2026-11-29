import type { Metadata } from "next";
import { ExtraInvitationPage } from "../extra-page";

export const metadata: Metadata = { title: "Save the Date maken — Proost Mee" };

export default function SaveTheDatePage() {
  return <ExtraInvitationPage kind="save_the_date" />;
}
