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
  // A restored photo goes back at the end of the gallery.
  const { data: last } = await supabase
    .from("media_assets")
    .select("position")
    .is("deleted_at", null)
    .order("position", { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle();
  await supabase
    .from("media_assets")
    .update({ deleted_at: null, position: (last?.position ?? 0) + 1 })
    .eq("id", id);
  revalidatePath("/admin/media");
  revalidatePath("/");
}

/**
 * Saves the gallery order the admin arranged by dragging. `ids` is every
 * photo in the library, first photo first.
 */
export async function saveMediaOrderAction(ids: string[]): Promise<{ ok: boolean; message?: string }> {
  await requireStaff();
  if (!Array.isArray(ids) || ids.length === 0 || ids.some((id) => typeof id !== "string")) {
    return { ok: false, message: "Nothing to save." };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_media_order", { ids });
  if (error) return { ok: false, message: "The new order could not be saved. Please try again." };
  revalidatePath("/admin/media");
  revalidatePath("/");
  return { ok: true };
}

/** Deletes a removed photo for good: its file in Storage, then its record. */
export async function deleteMediaForeverAction(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id"));
  const supabase = await createClient();
  const { data: photo } = await supabase
    .from("media_assets")
    .select("id, storage_path, deleted_at")
    .eq("id", id)
    .maybeSingle();
  // Only photos already in "Removed" can be deleted for good.
  if (!photo || !photo.deleted_at) return;
  if (!photo.storage_path.startsWith("static:")) {
    const { error } = await supabase.storage.from("media").remove([photo.storage_path]);
    if (error) return;
  }
  await supabase.from("media_assets").delete().eq("id", id);
  revalidatePath("/admin/media");
  revalidatePath("/");
}
