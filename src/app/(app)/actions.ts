"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { classifyRows } from "@/lib/guest-match";
import { pruneEmptyGroups } from "@/lib/prune-groups";
import { createClient } from "@/lib/supabase/server";
import { logError } from "@/lib/log-error";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/inloggen");
}

export async function toggleTodo(id: string, done: boolean) {
  const supabase = await createClient();
  await supabase.from("todos").update({ done }).eq("id", id);
  revalidatePath("/dashboard");
  revalidatePath("/todo");
}

export async function deleteTodo(id: string) {
  const supabase = await createClient();
  // Systeemitems (met system_key) blijven altijd staan.
  await supabase.from("todos").delete().eq("id", id).is("system_key", null);
  revalidatePath("/dashboard");
  revalidatePath("/todo");
}

export type TodoChange = { title: string; dueDate: string; assignee: string };

export async function updateTodo(id: string, change: TodoChange): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/inloggen");

  const title = clean(String(change.title));
  const assignee = clean(String(change.assignee));
  const dueRaw = clean(String(change.dueDate));
  const dueDate = dueRaw && /^\d{4}-\d{2}-\d{2}$/.test(dueRaw) ? dueRaw : null;
  const failed = "De wijziging kon niet worden opgeslagen. Probeer het opnieuw.";

  const { data: item } = await supabase.from("todos").select("system_key").eq("id", id).maybeSingle();
  if (!item) return { error: "Deze to-do bestaat niet meer. Ververs de pagina." };
  // De titel van een automatisch item ligt vast; wie het oppakt en wanneer mag wel.
  if (!item.system_key) {
    if (!title) return { error: "Geef je to-do een titel." };
    if (title.length > 160) return { error: "Houd de titel onder de 160 tekens." };
  }

  const { data, error } = await supabase
    .from("todos")
    .update({ ...(item.system_key ? {} : { title: title! }), due_date: dueDate, assignee: assignee?.slice(0, 80) ?? null })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) {
    if (error) await logError("updateTodo", error.message, { detail: { code: error.code } });
    return { error: failed };
  }
  revalidatePath("/dashboard");
  revalidatePath("/todo");
  return { error: null };
}

export type TodoFormState = { error: string | null; saved: number };

export async function addTodo(
  prev: TodoFormState,
  formData: FormData,
): Promise<TodoFormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/inloggen");

  const title = clean(formData.get("title"));
  if (!title) return { error: "Geef je to-do een titel.", saved: prev.saved };
  if (title.length > 160) {
    return { error: "Houd de titel onder de 160 tekens.", saved: prev.saved };
  }

  const dueRaw = clean(formData.get("due_date"));
  const dueDate = dueRaw && /^\d{4}-\d{2}-\d{2}$/.test(dueRaw) ? dueRaw : null;

  const { error } = await supabase.from("todos").insert({
    owner_id: user.id,
    title,
    due_date: dueDate,
    assignee: clean(formData.get("assignee")),
  });

  if (error) {
    await logError("addTodo", error.message, { detail: { code: error.code } });
    return { error: "De to-do kon niet worden opgeslagen. Probeer het opnieuw.", saved: prev.saved };
  }

  revalidatePath("/dashboard");
  revalidatePath("/todo");
  return { error: null, saved: prev.saved + 1 };
}

export async function setGuestStatus(id: string, status: "pending" | "attending" | "declined") {
  const supabase = await createClient();
  await supabase.from("guests").update({ rsvp_status: status }).eq("id", id);
  revalidatePath("/gasten");
  revalidatePath("/dashboard");
}

export async function deleteGuest(id: string) {
  const supabase = await createClient();
  await supabase.from("guests").delete().eq("id", id);
  await pruneEmptyGroups(supabase);
  revalidatePath("/gasten");
  revalidatePath("/dashboard");
}

export type GuestFormState = { error: string | null };

function clean(value: FormDataEntryValue | null) {
  const v = typeof value === "string" ? value.trim() : "";
  return v.length ? v : null;
}

async function readGuestForm(
  supabase: Awaited<ReturnType<typeof createClient>>,
  ownerId: string,
  formData: FormData,
): Promise<{ error: string } | { values: Record<string, string | null> }> {
  const firstName = clean(formData.get("first_name"));
  if (!firstName) return { error: "Vul in elk geval een voornaam in." };

  const email = clean(formData.get("email"));
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Dit e-mailadres lijkt niet te kloppen." };
  }

  // Groep zoeken of aanmaken
  let groupId: string | null = null;
  const groupName = clean(formData.get("group"));
  if (groupName) {
    const { data: existing } = await supabase
      .from("guest_groups")
      .select("id")
      .eq("name", groupName)
      .maybeSingle();

    if (existing) {
      groupId = existing.id;
    } else {
      const { data: created, error } = await supabase
        .from("guest_groups")
        .insert({ name: groupName, owner_id: ownerId })
        .select("id")
        .single();
      if (error) {
        await logError("deleteGuest", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
        return { error: "De groep kon niet worden opgeslagen. Probeer het opnieuw." };
      }
      groupId = created.id;
    }
  }

  return {
    values: {
      first_name: firstName,
      last_name: clean(formData.get("last_name")),
      email,
      phone: clean(formData.get("phone")),
      plus_one_name: [clean(formData.get("plus_one_first_name")), clean(formData.get("plus_one_last_name"))].filter(Boolean).join(" ") || null,
      dietary: clean(formData.get("dietary")),
      group_id: groupId,
    },
  };
}

export async function addGuest(
  _prev: GuestFormState,
  formData: FormData,
): Promise<GuestFormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/inloggen");

  const parsed = await readGuestForm(supabase, user.id, formData);
  if ("error" in parsed) return { error: parsed.error };

  const { error } = await supabase.from("guests").insert({ owner_id: user.id, ...parsed.values });
  if (error) {
    await logError("addGuest", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
    return { error: "De gast kon niet worden opgeslagen. Probeer het opnieuw." };
  }

  revalidatePath("/gasten");
  revalidatePath("/dashboard");
  redirect("/gasten?toegevoegd=1");
}

export async function updateGuest(
  id: string,
  _prev: GuestFormState,
  formData: FormData,
): Promise<GuestFormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/inloggen");

  const parsed = await readGuestForm(supabase, user.id, formData);
  if ("error" in parsed) return { error: parsed.error };

  const { error } = await supabase.from("guests").update(parsed.values).eq("id", id);
  if (error) {
    await logError("updateGuest", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
    return { error: "De wijzigingen konden niet worden opgeslagen. Probeer het opnieuw." };
  }
  await pruneEmptyGroups(supabase);

  revalidatePath("/gasten");
  revalidatePath("/dashboard");
  redirect("/gasten?bewerkt=1");
}

export type ImportRow = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  plus_one_name: string;
  dietary: string;
  group: string;
};

const MAX_IMPORT = 500;

/** Importeert gasten uit een gecontroleerde spreadsheet. Geeft het aantal toegevoegde gasten of een foutmelding. */
export type ImportMode = "skip" | "update";
export type ImportResult = { error: string } | { added: number; updated: number; skipped: number };

export async function importGuests(rows: ImportRow[], mode: ImportMode = "skip"): Promise<ImportResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/inloggen");

  if (!Array.isArray(rows) || rows.length === 0) return { error: "Er zijn geen gasten om te importeren." };
  if (rows.length > MAX_IMPORT) return { error: `Importeer maximaal ${MAX_IMPORT} gasten per keer.` };

  const cut = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const cleaned = rows.map((r) => ({
    first_name: cut(r.first_name, 80),
    last_name: cut(r.last_name, 80) || null,
    email: cut(r.email, 160) || null,
    phone: cut(r.phone, 40) || null,
    plus_one_name: cut(r.plus_one_name, 120) || null,
    dietary: cut(r.dietary, 300) || null,
    group: cut(r.group, 60),
  }));
  if (cleaned.some((r) => !r.first_name)) return { error: "Elke gast heeft een voornaam nodig." };
  if (cleaned.some((r) => r.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email))) {
    return { error: "Een of meer e-mailadressen kloppen niet." };
  }

  // Wie staat er al in de lijst? De controle gebeurt hier opnieuw, ook al toonde het scherm hem al.
  const { data: existingRows, error: existingError } = await supabase
    .from("guests")
    .select("id, first_name, last_name, email, phone")
    .limit(5000);
  if (existingError) {
    await logError("importGuests", existingError.message, { detail: { code: existingError.code } });
    return { error: "De gastenlijst kon niet worden gelezen. Probeer het opnieuw." };
  }
  const existing = (existingRows ?? []).map((g) => ({
    id: g.id as string,
    first_name: g.first_name as string,
    last_name: (g.last_name as string | null) ?? null,
    email: (g.email as string | null) ?? null,
    phone: (g.phone as string | null) ?? null,
  }));
  const classified = classifyRows(cleaned, existing);
  const fresh = classified.filter((c) => c.kind === "new").map((c) => c.row);
  const matches = classified.filter((c) => c.kind === "existing");
  const duplicates = classified.filter((c) => c.kind === "duplicate").length;

  // Groepen: bestaande hergebruiken, ontbrekende aanmaken (alleen voor rijen die we echt verwerken).
  const handled = mode === "update" ? [...fresh, ...matches.map((m) => m.row)] : fresh;
  const names = Array.from(new Set(handled.map((r) => r.group).filter(Boolean)));
  const groupIds = new Map<string, string>();
  if (names.length) {
    const { data: groupsFound } = await supabase.from("guest_groups").select("id, name").in("name", names);
    (groupsFound ?? []).forEach((g) => groupIds.set(g.name as string, g.id as string));
    const missing = names.filter((n) => !groupIds.has(n));
    if (missing.length) {
      const { data: created, error } = await supabase
        .from("guest_groups")
        .insert(missing.map((name) => ({ name, owner_id: user.id })))
        .select("id, name");
      if (error) {
        await logError("importGuests", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
        return { error: "De groepen konden niet worden aangemaakt. Probeer het opnieuw." };
      }
      (created ?? []).forEach((g) => groupIds.set(g.name as string, g.id as string));
    }
  }

  if (fresh.length) {
    const { error } = await supabase.from("guests").insert(
      fresh.map(({ group, ...r }) => ({ owner_id: user.id, ...r, group_id: group ? (groupIds.get(group) ?? null) : null })),
    );
    if (error) {
      await logError("importGuests", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
      return { error: "De gasten konden niet worden opgeslagen. Probeer het opnieuw." };
    }
  }

  // Bijwerken: alleen ingevulde velden uit het bestand; een leeg veld wist niets bij de bestaande gast.
  let updated = 0;
  if (mode === "update") {
    for (let i = 0; i < matches.length; i += 20) {
      const results = await Promise.all(
        matches.slice(i, i + 20).map(async ({ row, existingIndex }) => {
          const patch: Record<string, string | null> = {};
          if (row.last_name) patch.last_name = row.last_name;
          if (row.email) patch.email = row.email;
          if (row.phone) patch.phone = row.phone;
          if (row.plus_one_name) patch.plus_one_name = row.plus_one_name;
          if (row.dietary) patch.dietary = row.dietary;
          if (row.group && groupIds.has(row.group)) patch.group_id = groupIds.get(row.group)!;
          if (Object.keys(patch).length === 0) return true;
          const { error } = await supabase.from("guests").update(patch).eq("id", existing[existingIndex].id);
          return !error;
        }),
      );
      updated += results.filter(Boolean).length;
      if (results.some((ok) => !ok)) {
        await logError("importGuests", "Bijwerken van een bestaande gast mislukt");
        return { error: "Niet alle bestaande gasten konden worden bijgewerkt. Probeer het opnieuw." };
      }
    }
  }

  revalidatePath("/gasten");
  revalidatePath("/dashboard");
  revalidatePath("/versturen");
  return { added: fresh.length, updated, skipped: duplicates + (mode === "skip" ? matches.length : 0) };
}

// ---------- Groepen beheren ----------

export type GroupResult = { ok: true } | { ok: false; error: string };

function revalidateGroups() {
  revalidatePath("/gasten");
  revalidatePath("/versturen");
  revalidatePath("/uitnodiging");
}

export async function renameGroup(id: string, rawName: string): Promise<GroupResult> {
  const name = rawName.trim().replace(/\s+/g, " ").slice(0, 60);
  if (!name) return { ok: false, error: "Geef de groep een naam." };
  const supabase = await createClient();
  const { data: clash } = await supabase.from("guest_groups").select("id").eq("name", name).neq("id", id).maybeSingle();
  if (clash) return { ok: false, error: "Er bestaat al een groep met deze naam." };
  const { error } = await supabase.from("guest_groups").update({ name }).eq("id", id);
  if (error) {
    await logError("renameGroup", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
    return { ok: false, error: "De naam kon niet worden gewijzigd." };
  }
  revalidateGroups();
  return { ok: true };
}

/** Verwijdert een groep; de gasten blijven staan, zonder groep. Een bijbehorende uitnodiging verdwijnt mee. */
export async function deleteGroup(id: string): Promise<GroupResult> {
  const supabase = await createClient();
  const { data: inv } = await supabase.from("invitations").select("id").eq("group_id", id).maybeSingle();
  if (inv) {
    const { count } = await supabase.from("invitations").select("id", { count: "exact", head: true });
    if ((count ?? 0) <= 1) return { ok: false, error: "Dit is de enige uitnodiging; die kun je niet verwijderen." };
  }
  const { error } = await supabase.from("guest_groups").delete().eq("id", id);
  if (error) {
    await logError("deleteGroup", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
    return { ok: false, error: "De groep kon niet worden verwijderd." };
  }
  revalidateGroups();
  return { ok: true };
}

export async function createGroup(rawName: string): Promise<GroupResult> {
  const name = rawName.trim().replace(/\s+/g, " ").slice(0, 60);
  if (!name) return { ok: false, error: "Geef de groep een naam." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/inloggen");
  const { data: clash } = await supabase.from("guest_groups").select("id").eq("name", name).maybeSingle();
  if (clash) return { ok: false, error: "Er bestaat al een groep met deze naam." };
  const { error } = await supabase.from("guest_groups").insert({ name, owner_id: user.id, keep: true });
  if (error) {
    await logError("createGroup", error?.message ?? "Onbekende databasefout", { detail: { code: error?.code } });
    return { ok: false, error: "De groep kon niet worden aangemaakt." };
  }
  revalidateGroups();
  return { ok: true };
}

/** Zet de gekozen gasten in een groep. Een gast die al in een andere groep zit, wordt verplaatst. */
export async function addGuestsToGroup(groupId: string, guestIds: string[]): Promise<GroupResult> {
  const ids = Array.from(new Set(guestIds)).slice(0, 1000);
  if (ids.length === 0) return { ok: false, error: "Kies minstens één gast." };
  const supabase = await createClient();
  const { data: group } = await supabase.from("guest_groups").select("id").eq("id", groupId).maybeSingle();
  if (!group) return { ok: false, error: "Deze groep bestaat niet meer." };
  const { error } = await supabase.from("guests").update({ group_id: groupId }).in("id", ids);
  if (error) {
    await logError("addGuestsToGroup", error.message, { detail: { code: error.code } });
    return { ok: false, error: "De gasten konden niet aan de groep worden toegevoegd." };
  }
  // Een groep waar niemand meer in zit (en die niet handmatig is aangemaakt) wordt opgeruimd.
  await pruneEmptyGroups(supabase);
  revalidateGroups();
  revalidatePath("/dashboard");
  return { ok: true };
}
