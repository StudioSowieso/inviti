import type { Metadata } from "next";
import { confirmLogin } from "./actions";

export const metadata: Metadata = { title: "Inloggen bevestigen — Proost Mee", robots: { index: false } };

/** Tussenstap vanuit de e-mail: pas na een klik op de knop wordt de inlogtoken gebruikt. */
export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string; redirect_to?: string }>;
}) {
  const { token_hash, type, redirect_to } = await searchParams;
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <h1 className="font-serif text-4xl leading-none font-medium">Nog één klik</h1>
      <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
        Klik op de knop om in te loggen bij Proost Mee.
      </p>
      <form action={confirmLogin} className="mt-8">
        <input type="hidden" name="token_hash" value={token_hash ?? ""} />
        <input type="hidden" name="type" value={type ?? ""} />
        <input type="hidden" name="redirect_to" value={redirect_to ?? ""} />
        <button type="submit" className="btn-primary">
          Inloggen
        </button>
      </form>
    </main>
  );
}
