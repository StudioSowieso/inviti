import type { Metadata } from "next";
import { ExtraSendPage } from "../extra-send-page";

export const metadata: Metadata = { title: "Save the Date versturen — Proost Mee" };

export default function SaveTheDatePage() {
  return <ExtraSendPage kind="save_the_date" />;
}
