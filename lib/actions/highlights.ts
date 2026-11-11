"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function saveHighlightAction(formData: FormData) {
  await requireStaff();
  const supabase = await createClient();

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const accent = String(formData.get("accent") ?? "") || null;
  const icon = String(formData.get("icon") ?? "") || null;
  const imageAssetId = String(formData.get("image_asset_id") ?? "") || null;
  const published = formData.get("published") === "on";
  const detailsRaw = String(formData.get("details") ?? "");
  const details = detailsRaw
    .split("\n")
    .map((d) => d.trim())
    .filter(Boolean);

  if (!name) return;

  if (id) {
    await supabase
      .from("service_highlights")
      .update({ name, summary, accent, icon, image_asset_id: imageAssetId, published, details })
      .eq("id", id);
  } else {
    const { count } = await supabase.from("service_highlights").select("id", { count: "exact", head: true });
    await supabase.from("service_highlights").insert({
      slug: `${slugify(name)}-${Date.now().toString(36)}`,
      name,
      summary,
      accent,
      icon,
      image_asset_id: imageAssetId,
      published,
      details,
      position: count ?? 0,
    });
  }

  revalidatePath("/admin/highlights");
  revalidatePath("/");
}

export async function softDeleteHighlightAction(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("service_highlights").update({ deleted_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/admin/highlights");
  revalidatePath("/");
}

export async function restoreHighlightAction(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("service_highlights").update({ deleted_at: null }).eq("id", id);
  revalidatePath("/admin/highlights");
  revalidatePath("/");
}

export async function moveHighlightAction(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id"));
  const direction = String(formData.get("direction"));
  const supabase = await createClient();

  const { data: rows } = await supabase
    .from("service_highlights")
    .select("id, position")
    .is("deleted_at", null)
    .order("position");
  if (!rows) return;

  const index = rows.findIndex((r) => r.id === id);
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapIndex < 0 || swapIndex >= rows.length) return;

  const a = rows[index];
  const b = rows[swapIndex];
  await supabase.from("service_highlights").update({ position: b.position }).eq("id", a.id);
  await supabase.from("service_highlights").update({ position: a.position }).eq("id", b.id);

  revalidatePath("/admin/highlights");
  revalidatePath("/");
}
