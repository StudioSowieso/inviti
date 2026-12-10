import type { createClient } from "@/lib/supabase/server";
import { logError } from "@/lib/log-error";
import { PHOTO_BUCKET } from "./defaults";

type Db = Awaited<ReturnType<typeof createClient>>;

/**
 * Hoe oud een foto minstens moet zijn voordat we hem opruimen. Een foto die net is geüpload maar nog niet is
 * opgeslagen (bijvoorbeeld in een ander tabblad), mag niet verdwijnen.
 */
const MIN_AGE_MS = 2 * 24 * 60 * 60 * 1000;

/** Uitnodigingsfoto's heten <soort>-<tijd>.jpg (hero, story, image, locatie). Wensenlijstfoto's (wens-…) regelt de wensenlijst zelf. */
const INVITATION_PHOTO = /^(?!wens-)[a-z]+-(\d{10,})\.jpg$/;

/**
 * Verwijdert foto's van de trouwuitnodiging, Save the Date en After Wedding die nergens meer worden gebruikt:
 * vervangen of weggehaalde foto's, en uploads die nooit zijn opgeslagen. Draait na het opslaan of verwijderen.
 * Een fout hier mag het opslaan nooit tegenhouden; die loggen we alleen.
 */
export async function cleanupInvitationPhotos(supabase: Db, userId: string): Promise<void> {
  try {
    const [{ data: files, error: listError }, { data: invitations, error: invError }, { data: extras, error: extraError }] =
      await Promise.all([
        supabase.storage.from(PHOTO_BUCKET).list(userId, { limit: 1000 }),
        supabase.from("invitations").select("config"),
        supabase.from("extra_invitations").select("config"),
      ]);
    // Zonder volledig beeld van wat er in gebruik is, ruimen we niets op.
    if (listError || invError || extraError || !files) return;

    const inUse = JSON.stringify([...(invitations ?? []), ...(extras ?? [])].map((r) => r.config));
    const now = Date.now();
    const unused = files
      .filter((f) => {
        const match = INVITATION_PHOTO.exec(f.name);
        if (!match) return false;
        const uploadedAt = Number(match[1]);
        if (!Number.isFinite(uploadedAt) || now - uploadedAt < MIN_AGE_MS) return false;
        return !inUse.includes(`${userId}/${f.name}`);
      })
      .map((f) => `${userId}/${f.name}`);

    if (unused.length) {
      const { error } = await supabase.storage.from(PHOTO_BUCKET).remove(unused);
      if (error) await logError("cleanupInvitationPhotos", error.message, { severity: "warning" });
    }
  } catch (e) {
    await logError("cleanupInvitationPhotos", e instanceof Error ? e.message : String(e), { severity: "warning" });
  }
}
