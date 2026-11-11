"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";

/** Save the alt text / caption / rights checkbox edited inline in the photo library. */
export async function saveMediaDetailsAction(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id"));
  const altText = String(formData.get("alt_text") ?? "").trim();
  const caption = String(formData.get("caption") ?? "").trim();
  const rightsConfirmed = formData.get("rights_confirmed") === "on";

  const supabase = await createClient();
  await supabase
    .from("media_assets")
    .update({ alt_text: altText, caption: caption || null, rights_confirmed: rightsConfirmed })
    .eq("id", id);

  revalidatePath("/admin/media");
  revalidatePath("/");
}

export async function softDeleteMediaFormAction(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("media_assets").update({ deleted_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/admin/media");
  revalidatePath("/");
}

export async function restoreMediaFormAction(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("media_assets").update({ deleted_at: null }).eq("id", id);
  revalidatePath("/admin/media");
  revalidatePath("/");
}
