"use client";

import { createContext, useContext, type ComponentProps } from "react";

/** Staat aan bij voorbeelden op de marketingpagina's: daar mag de uitnodiging geen eigen H1 hebben. */
export const DemoContext = createContext(false);

/** De hoofdtitel van een uitnodiging: een H1 voor gasten, een gewone div in een voorbeeld. */
export function InvTitle(props: ComponentProps<"h1">) {
  return useContext(DemoContext) ? <div {...props} /> : <h1 {...props} />;
}

/** Tussenkop in een uitnodiging: een H2 voor gasten, een gewone div in een voorbeeld. */
export function InvHeading(props: ComponentProps<"h2">) {
  return useContext(DemoContext) ? <div {...props} /> : <h2 {...props} />;
}
