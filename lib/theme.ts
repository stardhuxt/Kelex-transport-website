import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { SiteSettings, SiteTheme } from "@/lib/db/types";

export const DEFAULT_THEME: SiteTheme = "navy";
export const DEFAULT_CUSTOM_BACKGROUND = "#16364f";
export const DEFAULT_CUSTOM_ACCENT = "#eeb400";

/** Shown in the admin picker, each with swatch colours matching globals.css. The "Custom" option is rendered separately, since its swatch is whatever the admin last picked rather than a fixed pair. */
export const THEME_OPTIONS: { value: SiteTheme; label: string; description: string; swatch: [string, string, string] }[] = [
  {
    value: "navy",
    label: "Navy",
    description: "The original deep-blue Kelex look.",
    swatch: ["#16364f", "#1d4162", "#eeb400"],
  },
  {
    value: "forest",
    label: "Forest",
    description: "A dark green take on the same layout.",
    swatch: ["#15301f", "#1c3d28", "#eeb400"],
  },
  {
    value: "charcoal",
    label: "Charcoal",
    description: "A neutral dark grey, warmer and less blue.",
    swatch: ["#262a30", "#2f343b", "#eeb400"],
  },
  {
    value: "bright",
    label: "Bright",
    description: "A warm off-white page with dark text, for a lighter feel.",
    swatch: ["#faf7ef", "#ffffff", "#eeb400"],
  },
];

/** Reads the site's full appearance settings. Falls back to navy if the row is missing or unreachable. */
export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("site_settings")
    .select("theme, custom_background, custom_accent, updated_at")
    .eq("id", 1)
    .single();

  return {
    id: 1,
    theme: (data?.theme as SiteTheme | undefined) ?? DEFAULT_THEME,
    custom_background: data?.custom_background ?? null,
    custom_accent: data?.custom_accent ?? null,
    updated_at: data?.updated_at ?? new Date().toISOString(),
  };
}

/** Reads just the active colour scheme. Falls back to "navy" if the row is missing or unreachable. */
export async function getActiveTheme(): Promise<SiteTheme> {
  const settings = await getSiteSettings();
  return settings.theme;
}
