import type { Metadata } from "next";
import { ExtraSendPage } from "../extra-send-page";

export const metadata: Metadata = { title: "After Wedding versturen — Proost Mee" };

export default function AfterWeddingPage() {
  return <ExtraSendPage kind="after_wedding" />;
}
