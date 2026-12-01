export type RsvpStatusCode = "ok" | "invalid" | "need_name" | "not_found" | "ambiguous" | "already" | "error";

export type RsvpLookup = {
  status: RsvpStatusCode;
  via?: "personal" | "group" | null;
  firstName?: string;
  plusOneName?: string | null;
  /** Eerdere antwoorden komen alleen terug via de persoonlijke link. */
  response?: "attending" | "declined" | null;
  plusOne?: boolean | null;
  dietary?: string | null;
  /** Eerdere antwoorden op de eigen vragen, per vraag-id (alleen via de persoonlijke link). */
  answers?: Record<string, string> | null;
};

export type RsvpSubmit = { status: RsvpStatusCode; via?: "personal" | "group" | null };

export type RsvpAnswer = { name?: string; attending: boolean; plusOne?: boolean; dietary?: string; answers?: Record<string, string> };
