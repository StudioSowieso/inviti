import type { ExtraKind } from "./types";

/** Wat je kunt versturen: de trouwuitnodiging, de Save the Date of de After Wedding. */
export type SendKind = "invitation" | ExtraKind;

export const SEND_COPY: Record<
  SendKind,
  {
    /** Naam in zinnen: "Je hebt nog geen … gemaakt". */
    name: string;
    path: string;
    defaultMessage: string;
    /** Onderwerp van de mail, zonder de namen. */
    subject: string;
    view: string;
    personalTab: string;
    groupTab: string;
    sentHint: string;
  }
> = {
  invitation: {
    name: "uitnodiging",
    path: "/versturen/uitnodiging",
    defaultMessage:
      "Hoi {voornaam},\n\nWe gaan trouwen op {datum}! Wij nodigen {je/jullie} graag uit voor onze bruiloft. Bekijk hier {je/jullie} persoonlijke uitnodiging:\n{link}\n\nLiefs,\n{namen}",
    subject: "Uitnodiging bruiloft",
    view: "Bekijk uitnodiging",
    personalTab: "Persoonlijke uitnodiging links",
    groupTab: "Uitnodiging links per groep",
    sentHint: "of je een uitnodiging echt hebt verstuurd",
  },
  save_the_date: {
    name: "Save the Date",
    path: "/versturen/save-the-date",
    defaultMessage:
      "Hoi {voornaam},\n\nSave the date! Op {datum} gaan we trouwen en dat vieren we graag met {jou/jullie}. Bekijk hier onze Save the Date:\n{link}\n\nDe uitnodiging volgt later.\n\nLiefs,\n{namen}",
    subject: "Save the Date bruiloft",
    view: "Bekijk Save the Date",
    personalTab: "Persoonlijke links",
    groupTab: "Links per groep",
    sentHint: "of je de Save the Date echt hebt verstuurd",
  },
  after_wedding: {
    name: "After Wedding",
    path: "/versturen/after-wedding",
    defaultMessage:
      "Hoi {voornaam},\n\nBedankt voor alle liefde rond onze bruiloft! We hebben een berichtje voor {jou/jullie} gemaakt. Bekijk het hier:\n{link}\n\nLiefs,\n{namen}",
    subject: "Na onze bruiloft",
    view: "Bekijk After Wedding",
    personalTab: "Persoonlijke links",
    groupTab: "Links per groep",
    sentHint: "of je het bericht echt hebt verstuurd",
  },
};
