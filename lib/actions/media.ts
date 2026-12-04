"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";
import { mediaUrl } from "@/lib/storage/media";
import type { ImageOption } from "@/lib/db/types";

type UploadResult = { ok: true; option: ImageOption } | { ok: false; message: string };

const BUCKET = "media";
// Photos arrive already shrunk by lib/image-prep.ts; this is just a safety net.
const MAX_BYTES = 3.5 * 1024 * 1024;

export async function quickUploadAction(formData: FormData): Promise<UploadResult> {
  await requireStaff();

  const file = formData.get("file");
  const altText = String(formData.get("alt_text") ?? "").trim();
  const rightsConfirmed = formData.get("rights_confirmed") === "on";

  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Choose a photo first." };
  }
  if (!altText) {
    return { ok: false, message: "Describe the photo in a few words first." };
  }
  if (!rightsConfirmed) {
    return { ok: false, message: "Tick the box to confirm you have permission to use this photo." };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, message: "That photo is too large. Please try a different photo." };
  }
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    return { ok: false, message: "Please upload a JPEG, PNG or WEBP photo." };
  }

  const supabase = await createClient();
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `uploads/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (uploadError) {
    return { ok: false, message: `Upload failed: ${uploadError.message}` };
  }

  // New photos go to the end of the gallery; the admin can drag them elsewhere.
  const { data: last } = await supabase
    .from("media_assets")
    .select("position")
    .is("deleted_at", null)
    .order("position", { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle();
  const position = (last?.position ?? 0) + 1;

  const { data: row, error: insertError } = await supabase
    .from("media_assets")
    .insert({ storage_path: path, alt_text: altText, rights_confirmed: rightsConfirmed, position })
    .select("*")
    .single();

  if (insertError || !row) {
    await supabase.storage.from(BUCKET).remove([path]);
    return { ok: false, message: `Could not save the photo: ${insertError?.message ?? "unknown error"}` };
  }

  revalidatePath("/admin/media");
  revalidatePath("/");

  return {
    ok: true,
    option: { value: row.id, label: row.alt_text, url: mediaUrl(row) },
  };
}
