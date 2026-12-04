"use server";

import { revalidatePath } from "next/cache";
import { getIsAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

const ID = /^[0-9a-f-]{36}$/i;

export async function deleteContactMessage(formData: FormData) {
  if (!(await getIsAdmin())) return;
  const id = formData.get("id");
  if (typeof id !== "string" || !ID.test(id)) return;
  const supabase = await createClient();
  // RLS laat alleen admins verwijderen.
  await supabase.from("contact_messages").delete().eq("id", id);
  revalidatePath("/admin/berichten");
}
