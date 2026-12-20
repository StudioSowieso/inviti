import type { ReactNode } from "react";

/**
 * Vette en schuine tekst in de teksten van de uitnodiging. Opgeslagen als **vet** en *schuin* (***beide*** kan ook);
 * de editor toont het als echte opmaak en hier wordt het omgezet naar opmaak op de pagina. Alles wat niet past blijft
 * gewone tekst, en er wordt nooit HTML uit de tekst gelezen.
 */
// Een markering telt alleen als er direct tegen de sterretjes tekst staat ("a * b * c" blijft dus gewone tekst).
const BODY = "[^\\s*](?:[^*\\n]*[^\\s*])?";
const TOKEN = new RegExp(`(\\*\\*\\*${BODY}\\*\\*\\*|\\*\\*${BODY}\\*\\*|\\*${BODY}\\*)`, "g");

export type RichSegment = { text: string; bold: boolean; italic: boolean };

/** Knipt een tekst in stukken met hun opmaak. */
export function parseRich(text: string | null | undefined): RichSegment[] {
  if (!text) return [];
  if (!text.includes("*")) return [{ text, bold: false, italic: false }];
  const out: RichSegment[] = [];
  for (const part of text.split(TOKEN)) {
    if (!part) continue;
    if (part.length > 6 && part.startsWith("***") && part.endsWith("***")) out.push({ text: part.slice(3, -3), bold: true, italic: true });
    else if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) out.push({ text: part.slice(2, -2), bold: true, italic: false });
    else if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) out.push({ text: part.slice(1, -1), bold: false, italic: true });
    else out.push({ text: part, bold: false, italic: false });
  }
  return out;
}

export function rich(text: string | null | undefined): ReactNode {
  if (!text || !text.includes("*")) return text ?? "";
  return parseRich(text).map((s, i) => {
    if (s.bold && s.italic) {
      return (
        <strong key={i}>
          <em>{s.text}</em>
        </strong>
      );
    }
    if (s.bold) return <strong key={i}>{s.text}</strong>;
    if (s.italic) return <em key={i}>{s.text}</em>;
    return s.text;
  });
}
