import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PurchaseTracking } from "@/components/analytics/purchase-tracking";
import { logError } from "@/lib/log-error";
import { retrieveSession, type StripeSession } from "@/lib/stripe";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Bedankt — Proost Mee" };
export const dynamic = "force-dynamic";

/** Ouder dan dit meten we niet meer: dan is dit een oud adres uit de geschiedenis, geen nieuwe aankoop. */
const MAX_AGE_SECONDS = 60 * 60 * 24;

/**
 * Korte bedankpagina na een geslaagde betaling, om de aankoop in de statistieken te melden. Bewust zonder menu en
 * zonder persoonsgegevens, omdat hier (met toestemming) Google Tag Manager kan laden. Het verwerken van de betaling
 * gebeurt in /betaald en in de webhook; hier controleren we alleen opnieuw bij Stripe dat er echt betaald is.
 */
export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  const user = await getUser();
  if (!user) redirect("/inloggen");
  if (!session_id || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(session_id)) redirect("/dashboard");

  let session: StripeSession | null = null;
  try {
    session = await retrieveSession(session_id);
  } catch (e) {
    await logError("bedankt", e instanceof Error ? e.message : "Onbekende fout");
  }
  const paid =
    session &&
    session.client_reference_id === user.id &&
    session.mode === "payment" &&
    session.payment_status === "paid" &&
    session.amount_total !== null &&
    session.currency !== null;
  if (!session || !paid) redirect("/dashboard");
  if (session.created && Date.now() / 1000 - session.created > MAX_AGE_SECONDS) redirect("/dashboard?betaald=1");

  return (
    <div className="card mx-auto mt-10 max-w-lg p-8 text-center">
      <h1 className="font-serif text-3xl font-medium">Bedankt, je betaling is gelukt</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">Je gaat zo automatisch door naar je dashboard.</p>
      <div className="mt-6 flex justify-center">
        <a href="/dashboard?betaald=1" className="btn-primary">Naar dashboard</a>
      </div>
      <PurchaseTracking
        transactionId={session.payment_intent ?? session.id}
        value={session.amount_total! / 100}
        currency={session.currency!.toUpperCase()}
        test={!session.livemode}
      />
    </div>
  );
}
