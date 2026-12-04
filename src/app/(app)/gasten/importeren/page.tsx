import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { firstName, greeting, coupleInitials } from "@/lib/format";
import { createClient, getUser } from "@/lib/supabase/server";
import { ImportView } from "./import-view";

export const metadata: Metadata = { title: "Gasten importeren — Proost Mee" };

export default async function ImportPage() {
  const [supabase, user] = await Promise.all([createClient(), getUser()]);
  const { data: profile } = await supabase.from("profiles").select("full_name, partner_name").eq("id", user!.id).maybeSingle();
  const { data: guestRows } = await supabase.from("guests").select("first_name, last_name, email, phone").limit(5000);
  const existing = (guestRows ?? []).map((g) => ({
    first_name: g.first_name as string,
    last_name: (g.last_name as string | null) ?? null,
    email: (g.email as string | null) ?? null,
    phone: (g.phone as string | null) ?? null,
  }));
  const name = profile?.full_name ?? user?.user_metadata?.full_name ?? "";

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <PageHeader
        greetingText={`${greeting()}, ${firstName(name)}`}
        title="Gasten importeren"
        initials={coupleInitials(name, profile?.partner_name)}
        backHref="/gasten"
        hideSettings
      />
      <ImportView existing={existing} />
    </div>
  );
}
