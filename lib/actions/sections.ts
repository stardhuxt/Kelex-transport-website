"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";
import type { SectionBody } from "@/lib/db/types";

function str(formData: FormData, key: string): string | undefined {
  const v = formData.get(key);
  return v === null ? undefined : String(v);
}

export async function saveSectionAction(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id"));
  if (!id) return;

  const supabase = await createClient();
  const { data: existing } = await supabase.from("site_sections").select("body").eq("id", id).single();
  const current: SectionBody = existing?.body ?? {};

  const patch: SectionBody = { ...current };
  const setIfPresent = (key: keyof SectionBody, formKey = key as string) => {
    const v = str(formData, formKey);
    if (v !== undefined) (patch as Record<string, unknown>)[key] = v;
  };

  setIfPresent("eyebrow");
  setIfPresent("heading");
  setIfPresent("text");
  setIfPresent("cta_label");
  setIfPresent("cta_href");
  setIfPresent("secondary_label");
  setIfPresent("secondary_href");

  const roadmapRaw = str(formData, "roadmap");
  if (roadmapRaw !== undefined) {
    patch.roadmap = roadmapRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  // Contact buttons: one per line, "Button text | link". Lines missing
  // either half are skipped rather than saved as a broken button.
  const itemsRaw = str(formData, "items");
  if (itemsRaw !== undefined) {
    patch.items = itemsRaw
      .split("\n")
      .map((line) => {
        const cut = line.indexOf("|");
        if (cut < 0) return null;
        const label = line.slice(0, cut).trim();
        const href = line.slice(cut + 1).trim();
        return label && href ? { label, href } : null;
      })
      .filter((item): item is { label: string; href: string } => item !== null);
  }

  const imageAssetId = str(formData, "image_asset_id");
  const published = formData.get("published") === "on";

  await supabase
    .from("site_sections")
    .update({
      body: patch,
      ...(imageAssetId !== undefined ? { image_asset_id: imageAssetId || null } : {}),
      published,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  revalidatePath("/admin/sections");
  revalidatePath("/");
}

export async function moveSectionAction(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id"));
  const direction = String(formData.get("direction"));
  const supabase = await createClient();

  const { data: all } = await supabase.from("site_sections").select("id, position, type").order("position");
  if (!all) return;
  // "Latest updates" isn't listed in the admin (it only shows once updates
  // exist), so the arrows move sections past it as if it weren't there.
  const rows = all.filter((r) => r.type !== "updates");

  const index = rows.findIndex((r) => r.id === id);
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapIndex < 0 || swapIndex >= rows.length) return;

  const a = rows[index];
  const b = rows[swapIndex];
  await supabase.from("site_sections").update({ position: b.position }).eq("id", a.id);
  await supabase.from("site_sections").update({ position: a.position }).eq("id", b.id);

  revalidatePath("/admin/sections");
  revalidatePath("/");
}
