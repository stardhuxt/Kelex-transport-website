"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";
import { normalizeHex } from "@/lib/color";
import type { SiteTheme } from "@/lib/db/types";

const VALID_THEMES: SiteTheme[] = ["navy", "forest", "charcoal", "bright", "custom"];

export async function saveThemeAction(formData: FormData) {
  await requireStaff();
  const theme = String(formData.get("theme"));
  if (!VALID_THEMES.includes(theme as SiteTheme)) return;

  const supabase = await createClient();
  await supabase.from("site_settings").update({ theme, updated_at: new Date().toISOString() }).eq("id", 1);

  // The theme is read in the root layout, so every page needs revalidating.
  revalidatePath("/", "layout");
  revalidatePath("/admin/appearance");
}

/** Saves the admin's two custom colour picks and switches the site to the "custom" theme. */
export async function saveCustomThemeAction(formData: FormData) {
  await requireStaff();
  const background = normalizeHex(String(formData.get("background") ?? ""));
  const accent = normalizeHex(String(formData.get("accent") ?? ""));
  if (!background || !accent) return;

  const supabase = await createClient();
  await supabase
    .from("site_settings")
    .update({
      theme: "custom",
      custom_background: background,
      custom_accent: accent,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);

  revalidatePath("/", "layout");
  revalidatePath("/admin/appearance");
}
