import { getSiteSettings, THEME_OPTIONS, DEFAULT_CUSTOM_BACKGROUND, DEFAULT_CUSTOM_ACCENT } from "@/lib/theme";
import { saveThemeAction } from "@/lib/actions/theme";
import { CustomThemePicker } from "@/components/admin/custom-theme-picker";

export default async function AppearancePage() {
  const settings = await getSiteSettings();
  const active = settings.theme;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold">Appearance</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pick the colour scheme for the whole site. Changes apply immediately for every visitor.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {THEME_OPTIONS.map((opt) => {
          const isActive = opt.value === active;
          return (
            <li key={opt.value}>
              <form action={saveThemeAction}>
                <input type="hidden" name="theme" value={opt.value} />
                <button
                  type="submit"
                  disabled={isActive}
                  className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                    isActive ? "border-primary ring-2 ring-primary/40" : "border-border hover:border-primary/60"
                  }`}
                >
                  <span className="flex gap-1.5" aria-hidden="true">
                    {opt.swatch.map((c, i) => (
                      <span key={i} className="h-8 w-8 rounded-full border border-white/10" style={{ background: c }} />
                    ))}
                  </span>
                  <span className="mt-3 block font-serif text-lg font-semibold">
                    {opt.label}
                    {isActive ? <span className="ml-2 rounded-full bg-primary px-2 py-0.5 align-middle font-sans text-xs font-semibold text-primary-foreground">Active</span> : null}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{opt.description}</span>
                </button>
              </form>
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
