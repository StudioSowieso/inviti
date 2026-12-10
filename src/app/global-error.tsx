"use client";

import { useEffect } from "react";
import { isChunkError, reloadOnce } from "@/lib/chunk-error";
import { logClientError } from "@/lib/log-error-client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const stale = isChunkError(error);
  const retry = () => (stale ? window.location.reload() : reset());

  useEffect(() => {
    logClientError("render-global", error.message || "Onbekende fout", { digest: error.digest });
    if (isChunkError(error)) reloadOnce();
  }, [error]);

  return (
    <html lang="nl">
      <body style={{ fontFamily: "sans-serif", textAlign: "center", padding: "4rem 1.5rem" }}>
        <h1>{stale ? "Er is een nieuwe versie" : "Er ging iets mis"}</h1>
        <p>{stale ? "Vernieuw de pagina om verder te gaan." : "We hebben de fout automatisch doorgegeven."}</p>
        <button onClick={retry}>{stale ? "Pagina vernieuwen" : "Opnieuw proberen"}</button>
      </body>
    </html>
  );
}
