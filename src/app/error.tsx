"use client";

import { useEffect } from "react";
import { isChunkError, reloadOnce } from "@/lib/chunk-error";
import { logClientError } from "@/lib/log-error-client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const stale = isChunkError(error);
  const retry = () => (stale ? window.location.reload() : reset());

  useEffect(() => {
    logClientError("render", error.message || "Onbekende fout", { digest: error.digest });
    if (isChunkError(error)) reloadOnce();
  }, [error]);

  return (
    <main className="mx-auto grid min-h-dvh max-w-md place-items-center px-6 text-center">
      <div>
        <h1 className="font-serif text-3xl font-medium">{stale ? "Er is een nieuwe versie" : "Er ging iets mis"}</h1>
        <p className="mt-3 text-sm text-muted">
          {stale
            ? "Vernieuw de pagina om verder te gaan."
            : "Sorry, dit is niet de bedoeling. We hebben de fout automatisch doorgegeven."}
        </p>
        <button
          onClick={retry}
          className="mt-6 rounded-full bg-forest px-6 py-3 text-sm text-white"
        >
          {stale ? "Pagina vernieuwen" : "Opnieuw proberen"}
        </button>
      </div>
    </main>
  );
}
