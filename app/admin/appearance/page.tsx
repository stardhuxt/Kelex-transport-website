import { getSiteSettings, THEME_OPTIONS, DEFAULT_CUSTOM_BACKGROUND, DEFAULT_CUSTOM_ACCENT } from "@/lib/theme";
import { ThemePresetCard } from "@/components/admin/theme-preset-card";
import { CustomThemePicker } from "@/components/admin/custom-theme-picker";

export default async function AppearancePage() {
  const settings = await getSiteSettings();
  const active = settings.theme;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold">Appearance</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Click a colour scheme to use it on the whole site straight away, or build your own below. You can switch back and forth as often as you like.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {THEME_OPTIONS.map((opt) => {
          const isActive = opt.value === active;
          return (
            <li key={opt.value}>
              <ThemePresetCard option={opt} isActive={isActive} />
            </li>
          );
        })}
      </ul>

      <div>
        <h2 className="font-serif text-lg font-semibold">Or build your own</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Not limited to the presets above. Pick exactly the colours you want.
        </p>
        <div className="mt-4">
          <CustomThemePicker
            isActive={active === "custom"}
            initialBackground={settings.custom_background ?? DEFAULT_CUSTOM_BACKGROUND}
            initialAccent={settings.custom_accent ?? DEFAULT_CUSTOM_ACCENT}
          />
        </div>
      </div>
    </div>
  );
}
