import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { GiftIcon, LockIcon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { getHasPaid } from "@/lib/billing";
import { firstName, greeting, coupleInitials } from "@/lib/format";
import { applyPalette, validPalette } from "@/lib/invitation/palettes";
import { getThemes, pickTheme } from "@/lib/invitation/themes";
import { createClient, getUser } from "@/lib/supabase/server";
import { normalizeWishItems } from "@/lib/wishlist";
import { createWishlist } from "./actions";
import { WishlistManager } from "./wishlist-manager";

export const metadata: Metadata = { title: "Wensenlijst — Proost Mee" };
// Gegevens ophalen uit een webshop (pagina en foto) mag iets langer duren.
export const maxDuration = 30;

export default async function WishlistPage() {
  const [supabase, user, hasPaid] = await Promise.all([createClient(), getUser(), getHasPaid()]);
  const [{ data: profile }, { data: main }, { data: wishlist, error }, { data: items, error: itemsError }, { data: claimed, error: claimedError }, { themes }] = await Promise.all([
    supabase.from("profiles").select("full_name, partner_name").eq("id", user!.id).maybeSingle(),
    supabase.from("invitations").select("theme_slug, config").order("created_at", { ascending: true }).limit(1).maybeSingle(),
    supabase.from("wishlists").select("token, title, intro").maybeSingle(),
    supabase.from("wishlist_items").select("id, name, description, price_cents, url, image_url").order("position").order("created_at"),
    // Alleen welke cadeaus zijn afgevinkt; door wie is voor niemand opvraagbaar.
    supabase.rpc("my_wishlist_claimed"),
    getThemes(),
  ]);
  if (error || itemsError || claimedError) throw new Error("De wensenlijst kon niet worden geladen.");

  const name = profile?.full_name ?? user?.user_metadata?.full_name ?? "";
  const header = (
    <>
      <PageHeader greetingText={`${greeting()}, ${firstName(name)}`} title="Wensenlijst" initials={coupleInitials(name, profile?.partner_name)} />
      {/* Op mobiel en tablet is er geen zijmenu; zonder deze link kom je niet terug. */}
      <Link href="/dashboard" className="inline-block text-sm text-muted underline-offset-4 hover:text-ink hover:underline lg:hidden">
        ← Terug naar dashboard
      </Link>
    </>
  );

  if (!main || !wishlist) {
    return (
      <div className="space-y-7">
        {header}
        <section className={`card flex max-w-2xl flex-col items-start p-7 sm:p-10 ${main ? "" : "border-dashed"}`}>
          <span className="grid size-12 place-items-center rounded-full bg-sage text-forest">
            {main ? <GiftIcon width={22} height={22} /> : <LockIcon width={22} height={22} />}
          </span>
          <h2 className="mt-5 font-serif text-3xl leading-tight font-medium">
            {main ? "Maak jullie wensenlijst" : "Maak eerst jullie trouwuitnodiging"}
          </h2>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
            {main
              ? "Zet de cadeaus die jullie graag krijgen op een rij en deel de lijst met jullie gasten via een eigen link. De pagina krijgt hetzelfde thema als jullie uitnodiging."
              : "De wensenlijst krijgt hetzelfde thema, dezelfde namen en datum als jullie trouwuitnodiging. Zodra die er is, kunnen jullie hier cadeaus toevoegen."}
          </p>
          <div className="mt-7 w-full sm:w-auto">
            {main ? (
              <form action={createWishlist}>
                <button type="submit" className="btn-primary">
                  Wensenlijst aanmaken
                </button>
              </form>
            ) : (
              <Link href="/uitnodiging/trouwuitnodiging" className="btn-primary">
                Trouwuitnodiging maken →
              </Link>
            )}
          </div>
        </section>
      </div>
    );
  }

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const origin = host ? `${h.get("x-forwarded-proto") ?? "https"}://${host}` : "";
  const base = pickTheme(themes, main.theme_slug as string);
  const claimedIds = new Set((claimed ?? []) as string[]);
  const theme = applyPalette(base, validPalette(base, (main.config as { palette?: string } | null)?.palette ?? ""));

  return (
    <div className="space-y-7">
      {header}
      <WishlistManager
        userId={user!.id}
        url={`${origin}/w/${wishlist.token}`}
        hasPaid={hasPaid}
        title={wishlist.title as string}
        intro={wishlist.intro as string}
        mainConfig={main.config}
        theme={theme}
        items={normalizeWishItems(
          (items ?? []).map((i) => ({ id: i.id, name: i.name, description: i.description, priceCents: i.price_cents, url: i.url, imageUrl: i.image_url, claimId: claimedIds.has(i.id as string) ? "afgevinkt" : undefined })),
        )}
      />
    </div>
  );
}
