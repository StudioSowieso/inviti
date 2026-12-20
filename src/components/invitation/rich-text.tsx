import type { ReactNode } from "react";

/**
 * Vette en schuine tekst in de teksten van de uitnodiging. In de editor staat dit als **vet** en *schuin*
 * (***beide*** kan ook); hier wordt het omgezet naar echte opmaak. Alles wat niet past blijft gewone tekst,
 * en er wordt nooit HTML uit de tekst gelezen.
 */
// Een markering telt alleen als er direct tegen de sterretjes tekst staat ("a * b * c" blijft dus gewone tekst).
const BODY = "[^\\s*](?:[^*\\n]*[^\\s*])?";
const TOKEN = new RegExp(`(\\*\\*\\*${BODY}\\*\\*\\*|\\*\\*${BODY}\\*\\*|\\*${BODY}\\*)`, "g");

export function rich(text: string | null | undefined): ReactNode {
  if (!text || !text.includes("*")) return text ?? "";
  return text.split(TOKEN).map((part, i) => {
    if (part.length > 6 && part.startsWith("***") && part.endsWith("***")) {
      return (
        <strong key={i}>
          <em>{part.slice(3, -3)}</em>
        </strong>
      );
    }
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>;
    return part;
  });
}
