"use server";

import { revalidatePath } from "next/cache";
import { compressImage } from "@/lib/compress-image";
import { PHOTO_BUCKET, photoUrl } from "@/lib/invitation/defaults";
import { logError } from "@/lib/log-error";
import { decodeHtml, extractProductInfo, imageType, looksBlocked } from "@/lib/product-info";
import { safeFetch } from "@/lib/safe-fetch";
import { SUPABASE_URL } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { MAX_DESCRIPTION, MAX_INTRO, MAX_NAME, MAX_TITLE, MAX_WISH_ITEMS, normalizeProductUrl, parsePrice } from "@/lib/wishlist";

type Db = Awaited<ReturnType<typeof createClient>>;
export type Result = { ok: true } | { ok: false; error: string };

const LOGGED_OUT = "Je bent uitgelogd. Log opnieuw in.";

async function currentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

function revalidate() {
  revalidatePath("/wensenlijst");
}

async function fail(source: string, error: { message: string; code?: string } | null, message: string): Promise<{ ok: false; error: string }> {
  if (error) await logError(source, error.message, { detail: { code: error.code } });
  return { ok: false, error: message };
}

/** Alleen foto's uit de eigen map van deze gebruiker. */
function ownPhoto(value: string, userId: string) {
  const url = photoUrl(value);
  return url.startsWith(`${SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/${userId}/`) ? url : "";
}

/** Ruimt een foto van de wensenlijst op als geen cadeau hem meer gebruikt. Andere foto's blijven altijd staan. */
async function removeUnusedImage(supabase: Db, userId: string, url: string) {
  const own = ownPhoto(url, userId);
  const file = own.split(`/${userId}/`)[1];
  if (!file || !/^wens-[\w.-]+$/.test(file)) return;
  const { count, error } = await supabase.from("wishlist_items").select("id", { count: "exact", head: true }).eq("image_url", own);
  if (error || count) return;
  await supabase.storage.from(PHOTO_BUCKET).remove([`${userId}/${file}`]);
}

/** Maakt de wensenlijst aan. Kan pas als de trouwuitnodiging bestaat (ook de database controleert dat). */
export async function createWishlist(): Promise<void> {
  const { supabase, user } = await currentUser();
  if (!user) return;
  const { data: main } = await supabase.from("invitations").select("id").limit(1).maybeSingle();
  if (!main) return;
  const { error } = await supabase.from("wishlists").upsert({ owner_id: user.id }, { onConflict: "owner_id", ignoreDuplicates: true });
  if (error) {
    await logError("createWishlist", error.message, { detail: { code: error.code } });
    throw new Error("De wensenlijst kon niet worden aangemaakt.");
  }
  revalidate();
}

export async function saveWishlistText(rawTitle: string, rawIntro: string): Promise<Result> {
  const { supabase, user } = await currentUser();
  if (!user) return { ok: false, error: LOGGED_OUT };
  const title = String(rawTitle).trim().slice(0, MAX_TITLE);
  const intro = String(rawIntro).replace(/\r\n/g, "\n").trim().slice(0, MAX_INTRO);
  if (!title) return { ok: false, error: "Geef de wensenlijst een titel." };
  const { data, error } = await supabase.from("wishlists").update({ title, intro }).eq("owner_id", user.id).select("owner_id");
  if (error || !data?.length) return fail("saveWishlistText", error, "Opslaan is niet gelukt. Probeer het opnieuw.");
  revalidate();
  return { ok: true };
}

export type WishInput = { id?: string; name: string; description: string; price: string; url: string; imageUrl: string };

export async function saveWishItem(input: WishInput): Promise<Result> {
  const { supabase, user } = await currentUser();
  if (!user) return { ok: false, error: LOGGED_OUT };

  const name = String(input.name).trim().replace(/\s+/g, " ").slice(0, MAX_NAME);
  if (!name) return { ok: false, error: "Geef het cadeau een naam." };
  const price = parsePrice(String(input.price));
  if (price === undefined) return { ok: false, error: "Vul de prijs in als bedrag, bijvoorbeeld 49,95." };
  const rawUrl = String(input.url).trim();
  const url = rawUrl ? normalizeProductUrl(rawUrl) : "";
  if (rawUrl && !url) return { ok: false, error: "Deze link klopt niet. Plak het hele webadres van het artikel." };
  const imageUrl = input.imageUrl ? ownPhoto(String(input.imageUrl), user.id) : "";
  if (input.imageUrl && !imageUrl) return { ok: false, error: "Deze afbeelding kan niet worden gebruikt. Upload hem opnieuw." };

  const row = {
    name,
    description: String(input.description).replace(/\r\n/g, "\n").trim().slice(0, MAX_DESCRIPTION),
    price_cents: price,
    url,
    image_url: imageUrl,
  };

  if (input.id) {
    const { data: before } = await supabase.from("wishlist_items").select("image_url").eq("id", input.id).maybeSingle();
    const { data, error } = await supabase.from("wishlist_items").update(row).eq("id", input.id).select("id");
    if (error || !data?.length) return fail("saveWishItem", error, "Opslaan is niet gelukt. Probeer het opnieuw.");
    if (before?.image_url && before.image_url !== imageUrl) await removeUnusedImage(supabase, user.id, before.image_url as string);
  } else {
    const { data: last } = await supabase.from("wishlist_items").select("position").order("position", { ascending: false }).limit(1).maybeSingle();
    const { error } = await supabase.from("wishlist_items").insert({ ...row, owner_id: user.id, position: ((last?.position as number | undefined) ?? 0) + 1 });
    if (error?.message.includes("wishlist_full")) return { ok: false, error: `Op een wensenlijst passen ${MAX_WISH_ITEMS} cadeaus.` };
    if (error) return fail("saveWishItem", error, "Toevoegen is niet gelukt. Probeer het opnieuw.");
  }
  revalidate();
  return { ok: true };
}

export async function deleteWishItem(id: string): Promise<Result> {
  const { supabase, user } = await currentUser();
  if (!user) return { ok: false, error: LOGGED_OUT };
  const { data, error } = await supabase.from("wishlist_items").delete().eq("id", id).select("image_url");
  if (error) return fail("deleteWishItem", error, "Verwijderen is niet gelukt.");
  const image = data?.[0]?.image_url as string | undefined;
  if (image) await removeUnusedImage(supabase, user.id, image);
  revalidate();
  return { ok: true };
}

/** Haalt het vinkje van een eigen cadeau weg, zonder te laten zien wie het had gezet. */
export async function releaseWishItem(id: string): Promise<Result> {
  const { supabase, user } = await currentUser();
  if (!user) return { ok: false, error: LOGGED_OUT };
  const { error } = await supabase.rpc("release_my_wish", { p_item: id });
  if (error) return fail("releaseWishItem", error, "Vrijgeven is niet gelukt.");
  revalidate();
  return { ok: true };
}

/** Zet een cadeau één plek hoger of lager. */
export async function moveWishItem(id: string, direction: -1 | 1): Promise<Result> {
  const { supabase, user } = await currentUser();
  if (!user) return { ok: false, error: LOGGED_OUT };
  const { data, error } = await supabase.from("wishlist_items").select("id, position").order("position").order("created_at");
  if (error || !data) return fail("moveWishItem", error, "Verplaatsen is niet gelukt.");
  const from = data.findIndex((r) => r.id === id);
  const to = from + (direction === 1 ? 1 : -1);
  if (from < 0 || to < 0 || to >= data.length) return { ok: true };
  const order = data.slice();
  [order[from], order[to]] = [order[to], order[from]];
  const results = await Promise.all(
    order.map((r, i) => (r.position === i + 1 ? null : supabase.from("wishlist_items").update({ position: i + 1 }).eq("id", r.id as string))),
  );
  const failed = results.find((r) => r?.error);
  if (failed?.error) return fail("moveWishItem", failed.error, "Verplaatsen is niet gelukt.");
  revalidate();
  return { ok: true };
}

/** Gooit een opgehaalde of geüploade foto weg die uiteindelijk niet is opgeslagen. */
export async function discardWishImage(url: string): Promise<void> {
  const { supabase, user } = await currentUser();
  if (user) await removeUnusedImage(supabase, user.id, String(url));
}

// ---------- Gegevens ophalen uit een link ----------

export type ProductResult =
  | { ok: true; name: string; description: string; price: number | null; imageUrl: string; notes: string[] }
  | { ok: false; error: string };

/** Eenvoudige rem per gebruiker (per serverproces): 30 keer per 10 minuten. */
const recent = new Map<string, number[]>();
function allowed(userId: string) {
  const now = Date.now();
  const times = (recent.get(userId) ?? []).filter((t) => now - t < 600_000);
  if (times.length >= 30) return false;
  recent.set(userId, [...times, now]);
  return true;
}

const MANUAL = "Vul de gegevens hieronder zelf in.";
const BLOCKED = `Deze webshop staat automatisch ophalen niet toe. ${MANUAL}`;

export async function fetchProduct(rawUrl: string): Promise<ProductResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { ok: false, error: LOGGED_OUT };
  const { data: wishlist } = await supabase.from("wishlists").select("owner_id").maybeSingle();
  if (!wishlist) return { ok: false, error: "Maak eerst jullie wensenlijst aan." };
  const url = normalizeProductUrl(rawUrl);
  if (!url) return { ok: false, error: "Plak eerst het hele webadres van het artikel." };
  if (!allowed(user.id)) return { ok: false, error: "Even rustig aan: probeer het over een paar minuten opnieuw." };

  let info;
  try {
    const page = await safeFetch(url, { accept: "text/html,application/xhtml+xml", maxBytes: 3_000_000, truncate: true });
    info = extractProductInfo(decodeHtml(page.body, page.contentType), page.url);
    if (looksBlocked(page.status, info)) return { ok: false, error: BLOCKED };
    if (page.status >= 400) return { ok: false, error: `Deze pagina is niet gevonden. Controleer de link. ${MANUAL}` };
    if (!/html/i.test(page.contentType)) return { ok: false, error: `Deze link is geen webpagina. ${MANUAL}` };
  } catch (e) {
    console.warn("[fetchProduct]", e instanceof Error ? e.message : e);
    return { ok: false, error: `De website kon niet worden bereikt. ${MANUAL}` };
  }
  if (!info.name && !info.imageUrl) return { ok: false, error: `Op deze pagina zijn geen gegevens gevonden. ${MANUAL}` };

  // De foto kopiëren we naar onze eigen opslag: die blijft werken en gasten laden niets van de webshop.
  let imageUrl = "";
  if (info.imageUrl) {
    try {
      const image = await safeFetch(info.imageUrl, { accept: "image/webp,image/jpeg,image/png", maxBytes: 10_000_000 });
      if (image.status === 200 && imageType(image.body)) {
        const body = await compressImage(image.body, "wish");
        const path = `${user.id}/wens-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, body, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false });
        if (error) await logError("fetchProduct", error.message);
        else imageUrl = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
      }
    } catch (e) {
      console.warn("[fetchProduct image]", e instanceof Error ? e.message : e);
    }
  }

  const notes: string[] = [];
  if (info.foreignCurrency) notes.push(`De prijs staat in ${info.foreignCurrency}; vul zelf het bedrag in euro in.`);
  else if (info.priceCents === null) notes.push("Geen prijs gevonden.");
  else notes.push("Controleer de prijs; die kan later veranderen.");
  if (!imageUrl) notes.push("Geen bruikbare afbeelding gevonden; je kunt er zelf een uploaden.");

  return { ok: true, name: info.name, description: info.description, price: info.priceCents, imageUrl, notes };
}
