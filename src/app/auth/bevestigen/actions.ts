"use server";

import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const TYPES: EmailOtpType[] = ["signup", "magiclink", "email", "recovery"];

/** Haalt `next` uit de redirect-URL van de mail en laat alleen paden op onze eigen site toe. */
export function safeNext(redirectTo: string | null | undefined): string {
  try {
    const next = new URL(redirectTo ?? "").searchParams.get("next") ?? "";
    return next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  } catch {
    return "/dashboard";
  }
}

/**
 * Verbruikt de inlogtoken pas na een klik op de knop (POST). Linkscanners van zakelijke mail openen
 * alleen de pagina (GET) en klikken niet, zodat de token, en daarmee ook de code in dezelfde mail,
 * geldig blijft.
 */
export async function confirmLogin(formData: FormData) {
  const tokenHash = String(formData.get("token_hash") ?? "");
  const type = String(formData.get("type") ?? "") as EmailOtpType;
  const next = safeNext(String(formData.get("redirect_to") ?? ""));
  if (!tokenHash || !TYPES.includes(type)) redirect("/inloggen?fout=link");

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  redirect(error ? "/inloggen?fout=link" : next);
}
