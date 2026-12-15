"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { requireStaff } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";
import { normalizeHex } from "@/lib/color";
import type { SiteTheme } from "@/lib/db/types";

const VALID_THEMES: SiteTheme[] = ["navy", "forest", "charcoal", "bright", "custom"];

export type ThemeFormState = { ok: boolean; message: string } | null;

const UNREACHABLE = "The colours could not be saved because the admin system can't be reached right now. Please wait a minute and try again.";

export async function saveThemeAction(_prev: ThemeFormState, formData: FormData): Promise<ThemeFormState> {
  try {
    await requireStaff();
    const theme = String(formData.get("theme"));
    if (!VALID_THEMES.includes(theme as SiteTheme)) return { ok: false, message: "Please choose one of the colour schemes." };

    const supabase = await createClient();
    const { error } = await supabase.from("site_settings").update({ theme, updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) return { ok: false, message: UNREACHABLE };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, message: UNREACHABLE };
  }

  // The theme is read in the root layout, so every page needs revalidating.
  revalidatePath("/", "layout");
  revalidatePath("/admin/appearance");
  return { ok: true, message: "Done. The website now uses this colour scheme." };
}

/** Saves the admin's two custom colour picks and switches the site to the "custom" theme. */
export async function saveCustomThemeAction(_prev: ThemeFormState, formData: FormData): Promise<ThemeFormState> {
  try {
    await requireStaff();
    const background = normalizeHex(String(formData.get("background") ?? ""));
    const accent = normalizeHex(String(formData.get("accent") ?? ""));
    if (!background || !accent) return { ok: false, message: "Please pick both a background colour and an accent colour." };

    const supabase = await createClient();
    const { error } = await supabase
      .from("site_settings")
      .update({
        theme: "custom",
        custom_background: background,
        custom_accent: accent,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    if (error) return { ok: false, message: UNREACHABLE };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, message: UNREACHABLE };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/appearance");
  return { ok: true, message: "Saved. The website now uses your colours. You can change them again at any time." };
}
