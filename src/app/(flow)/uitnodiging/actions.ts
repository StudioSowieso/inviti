"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { normalizeConfig } from "@/lib/invitation/defaults";
import type { Block } from "@/lib/invitation/types";
import type { RsvpQuestion } from "@/lib/rsvp-questions";
import { isExtraKind, normalizeExtraBlocks, savedAnimation } from "@/lib/invitation/extras";
import { validPalette } from "@/lib/invitation/palettes";
import { getThemes } from "@/lib/invitation/themes";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { logError } from "@/lib/log-error";
import { cleanupInvitationPhotos } from "@/lib/invitation/photo-cleanup";

/**
 * Het blok Cadeauwensen krijgt als knop de link naar de wensenlijst van deze gebruiker. Heeft die (nog) geen
 * wensenlijst, dan blijft de knop leeg en toont het blok geen knop.
 */
async function withWishlistLink<T extends { blocks: Block[] }>(supabase: Awaited<ReturnType<typeof createClient>>, config: T): Promise<T> {
  if (!config.blocks.some((b) => b.type === "text" && b.gift)) return config;
  const { data } = await supabase.from("wishlists").select("token").maybeSingle();
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const origin = host ? `${h.get("x-forwarded-proto") ?? "https"}://${host}` : "";
  const url = data?.token && origin ? `${origin}/w/${data.token}` : "";
  return { ...config, blocks: config.blocks.map((b) => (b.type === "text" && b.gift ? { ...b, buttonUrl: url } : b)) };
}

/** Slaat de allereerste uitnodiging op met wat er in de editor staat en opent daarna het gevraagde onderdeel. */
export async function createInvitation(themeSlug: string, rawConfig: unknown, tab: string): Promise<{ ok: false; error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Je bent uitgelogd. Log opnieuw in om op te slaan." };

  const { themes } = await getThemes();
  const chosen = themes.find((t) => t.slug === themeSlug);
  if (!chosen) return { ok: false, error: "Dit thema bestaat niet meer. Kies een ander thema." };

  const config = normalizeConfig(rawConfig);
  config.palette = validPalette(chosen, config.palette);

  // Bestaat er al een uitnodiging (bijvoorbeeld gemaakt in een ander tabblad), dan blijft die ongewijzigd.
  const { count, error: countError } = await supabase.from("invitations").select("id", { count: "exact", head: true });
  if (count) return { ok: false, error: "Jullie hebben al een uitnodiging. Ververs de pagina om die te openen." };
  const { error } = countError
    ? { error: countError }
    : await supabase.from("invitations").insert({ owner_id: user.id, theme_slug: themeSlug, config });
  if (error) {
    console.error("[createInvitation]", error);
    await logError("createInvitation", error.message, { detail: { code: error.code } });
    return { ok: false, error: "Opslaan is niet gelukt. Probeer het opnieuw." };
  }

  revalidatePath("/uitnodiging", "layout");
  redirect(`/uitnodiging/trouwuitnodiging?${new URLSearchParams({ tab })}`);
}

export type SaveResult = { ok: true; savedAt: string } | { ok: false; error: string };

export async function saveInvitation(id: string, themeSlug: string, rawConfig: unknown): Promise<SaveResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Je bent uitgelogd. Log opnieuw in om op te slaan." };

  const { themes } = await getThemes();
  if (!themes.some((t) => t.slug === themeSlug)) {
    return { ok: false, error: "Dit thema bestaat niet meer. Kies een ander thema." };
  }

  const config = await withWishlistLink(supabase, normalizeConfig(rawConfig));
  const theme = themes.find((t) => t.slug === themeSlug)!;
  config.palette = validPalette(theme, config.palette);
  // Zodra je een groepsuitnodiging zelf opslaat, geldt hij als aangepast.
  config.customized = true;
  const { data, error } = await supabase
    .from("invitations")
    .update({ theme_slug: themeSlug, config })
    .eq("id", id)
    .select("updated_at")
    .maybeSingle();

  if (error || !data) {
    console.error("[saveInvitation]", error);
    if (error) await logError("saveInvitation", error.message, { detail: { code: error.code } });
    return { ok: false, error: "Opslaan is niet gelukt. Probeer het opnieuw." };
  }

  // Thema, kleuren, animatie en details gelden voor alle uitnodigingen; de blokken en RSVP-vragen verschillen per groep.
  const { data: others } = await supabase.from("invitations").select("id, config").neq("id", id);
  for (const o of others ?? []) {
    const oc = normalizeConfig(o.config);
    await supabase
      .from("invitations")
      .update({
        theme_slug: themeSlug,
        config: {
          ...oc,
          partner1: config.partner1,
          partner2: config.partner2,
          date: config.date,
          time: config.time,
          city: config.city,
          animation: config.animation,
          palette: config.palette,
        },
      })
      .eq("id", o.id as string);
  }

  await cleanupInvitationPhotos(supabase, user.id);
  revalidatePath("/uitnodiging", "layout");
  return { ok: true, savedAt: data.updated_at as string };
}

// ---------- Uitnodigingen per groep ----------

export type VariantResult = { ok: true; id?: string } | { ok: false; error: string };

function cleanName(raw: string) {
  return raw.trim().replace(/\s+/g, " ").slice(0, 60);
}

async function currentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

function revalidateVariants() {
  revalidatePath("/uitnodiging", "layout");
  revalidatePath("/gasten");
  revalidatePath("/versturen");
}

/** Nieuwe uitnodiging voor een nieuwe groep; de inhoud begint als kopie van de huidige uitnodiging. */
export async function createVariant(rawName: string, fromId: string): Promise<VariantResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { ok: false, error: "Je bent uitgelogd." };
  const name = cleanName(rawName);
  if (!name) return { ok: false, error: "Geef de groep een naam." };

  const { data: source } = await supabase.from("invitations").select("theme_slug, config").eq("id", fromId).maybeSingle();
  if (!source) return { ok: false, error: "De huidige uitnodiging is niet gevonden." };

  let groupId: string | null = null;
  const { data: existing } = await supabase.from("guest_groups").select("id").eq("name", name).maybeSingle();
  if (existing) {
    const { count } = await supabase.from("invitations").select("id", { count: "exact", head: true }).eq("group_id", existing.id);
    if (count) return { ok: false, error: "Er is al een uitnodiging voor deze groep." };
    groupId = existing.id as string;
  } else {
    const { data: created, error } = await supabase.from("guest_groups").insert({ name, owner_id: user.id, keep: true }).select("id").single();
    if (error || !created) {
      await logError("createVariant", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
      return { ok: false, error: "De groep kon niet worden aangemaakt." };
    }
    groupId = created.id as string;
  }

  const { data, error } = await supabase
    .from("invitations")
    .insert({ owner_id: user.id, group_id: groupId, theme_slug: source.theme_slug, config: { ...normalizeConfig(source.config), customized: false } })
    .select("id")
    .single();
  if (error || !data) {
    await logError("createVariant", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
    return { ok: false, error: "De uitnodiging kon niet worden aangemaakt." };
  }
  revalidateVariants();
  return { ok: true, id: data.id as string };
}

/** De blokken van een andere groepsuitnodiging, om over te nemen in de uitnodiging die je nu bewerkt. */
export async function getVariantBlocks(id: string): Promise<{ ok: true; blocks: Block[]; rsvpQuestions: RsvpQuestion[] } | { ok: false; error: string }> {
  const { supabase, user } = await currentUser();
  if (!user) return { ok: false, error: "Je bent uitgelogd." };
  const { data } = await supabase.from("invitations").select("config").eq("id", id).maybeSingle();
  if (!data) return { ok: false, error: "Deze uitnodiging is niet gevonden." };
  const config = normalizeConfig(data.config);
  return { ok: true, blocks: config.blocks, rsvpQuestions: config.rsvpQuestions ?? [] };
}

/** Hernoemt de uitnodiging én de bijbehorende groep in de gastenlijst. */
export async function renameVariant(id: string, rawName: string): Promise<VariantResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { ok: false, error: "Je bent uitgelogd." };
  const name = cleanName(rawName);
  if (!name) return { ok: false, error: "Geef de groep een naam." };

  const { data: inv } = await supabase.from("invitations").select("group_id").eq("id", id).maybeSingle();
  if (!inv?.group_id) return { ok: false, error: "Deze uitnodiging is niet gevonden." };
  const { data: clash } = await supabase.from("guest_groups").select("id").eq("name", name).neq("id", inv.group_id).maybeSingle();
  if (clash) return { ok: false, error: "Er bestaat al een groep met deze naam." };

  const { error } = await supabase.from("guest_groups").update({ name }).eq("id", inv.group_id);
  if (error) {
    await logError("renameVariant", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
    return { ok: false, error: "De naam kon niet worden gewijzigd." };
  }
  revalidateVariants();
  return { ok: true };
}

/** Verwijdert een uitnodiging en de lege groep erbij. Alleen als er geen gasten in de groep zitten. */
export async function deleteVariant(id: string): Promise<VariantResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { ok: false, error: "Je bent uitgelogd." };

  const { count: total } = await supabase.from("invitations").select("id", { count: "exact", head: true });
  if ((total ?? 0) <= 1) return { ok: false, error: "Je hebt minimaal één uitnodiging nodig." };

  const { data: inv } = await supabase.from("invitations").select("group_id").eq("id", id).maybeSingle();
  if (!inv?.group_id) return { ok: false, error: "Deze uitnodiging is niet gevonden." };
  const { count: guests } = await supabase.from("guests").select("id", { count: "exact", head: true }).eq("group_id", inv.group_id);
  if (guests) return { ok: false, error: "Er zitten nog gasten in deze groep. Verplaats ze eerst in de gastenlijst." };

  // De uitnodiging verdwijnt mee met de groep.
  await supabase.from("guest_groups").delete().eq("id", inv.group_id);
  await cleanupInvitationPhotos(supabase, user.id);
  revalidateVariants();
  return { ok: true };
}

/**
 * Verwijdert de trouwuitnodiging (alle varianten), zodat het bruidspaar helemaal opnieuw kan beginnen.
 * Gasten, groepen, wensenlijst en betaling blijven staan.
 */
export async function deleteInvitation(): Promise<{ ok: false; error: string }> {
  const { supabase, user } = await currentUser();
  if (!user) return { ok: false, error: "Je bent uitgelogd." };

  const { error } = await supabase.from("invitations").delete().eq("owner_id", user.id);
  if (error) {
    await logError("deleteInvitation", error.message, { detail: { code: error.code } });
    return { ok: false, error: "Verwijderen is niet gelukt." };
  }
  await cleanupInvitationPhotos(supabase, user.id);
  revalidatePath("/", "layout");
  redirect("/uitnodiging/trouwuitnodiging");
}

// ---------- Save the Date en After Wedding ----------

/** Bewaart de blokken van een Save the Date of After Wedding. Al het andere komt uit de trouwuitnodiging. */
export async function saveExtraInvitation(kind: string, rawBlocks: unknown, rawAnimation?: unknown): Promise<SaveResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { ok: false, error: "Je bent uitgelogd. Log opnieuw in om op te slaan." };
  if (!isExtraKind(kind)) return { ok: false, error: "Deze pagina bestaat niet." };

  const { data: main } = await supabase
    .from("invitations")
    .select("config")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (!main) return { ok: false, error: "Maak eerst jullie trouwuitnodiging." };

  const { blocks } = await withWishlistLink(supabase, { blocks: normalizeExtraBlocks(kind, rawBlocks, normalizeConfig(main.config)) });
  const animation = savedAnimation({ animation: rawAnimation }, "none");
  const { data, error } = await supabase
    .from("extra_invitations")
    .upsert({ owner_id: user.id, kind, config: { version: 1, blocks, animation } }, { onConflict: "owner_id,kind" })
    .select("updated_at")
    .maybeSingle();

  if (error || !data) {
    console.error("[saveExtraInvitation]", error);
    if (error) await logError("saveExtraInvitation", error.message, { detail: { code: error.code, kind } });
    return { ok: false, error: "Opslaan is niet gelukt. Probeer het opnieuw." };
  }

  await cleanupInvitationPhotos(supabase, user.id);
  revalidatePath("/uitnodiging", "layout");
  return { ok: true, savedAt: data.updated_at as string };
}
