/** Structured data (JSON-LD) voor zoekmachines. "<" wordt ge-escapet zodat de inhoud het script niet kan sluiten. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
