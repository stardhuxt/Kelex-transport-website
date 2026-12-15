"use client";

import { useActionState, useMemo, useState } from "react";
import { deriveCustomPalette, normalizeHex } from "@/lib/color";
import { saveCustomThemeAction, type ThemeFormState } from "@/lib/actions/theme";

type Props = {
  isActive: boolean;
  initialBackground: string;
  initialAccent: string;
};

/**
 * The "Custom" appearance card. The admin picks two colours; everything else
 * (card, borders, muted text, which shade of the accent to use where) is
 * derived automatically so the site stays readable whatever they pick. The
 * swatch row below the pickers previews the derived palette live, before saving.
 */
export function CustomThemePicker({ isActive, initialBackground, initialAccent }: Props) {
  const [background, setBackground] = useState(initialBackground);
  const [accent, setAccent] = useState(initialAccent);
  // The button is only greyed out while a save is actually running, then comes back.
  const [result, formAction, pending] = useActionState<ThemeFormState, FormData>(saveCustomThemeAction, null);

  const preview = useMemo(() => {
    const bg = normalizeHex(background) ?? initialBackground;
    const ac = normalizeHex(accent) ?? initialAccent;
    return deriveCustomPalette(bg, ac);
  }, [background, accent, initialBackground, initialAccent]);

  return (
    <div
      className={`rounded-2xl border p-4 ${isActive ? "border-primary ring-2 ring-primary/40" : "border-border"}`}
    >
      <span className="mt-0 block font-serif text-lg font-semibold">
        Custom
        {isActive ? <span className="ml-2 rounded-full bg-primary px-2 py-0.5 align-middle font-sans text-xs font-semibold text-primary-foreground">Active</span> : null}
      </span>
      <span className="mt-1 block text-sm text-muted-foreground">
        Pick any two colours. Text colour, card shade, borders, and everything else adjust automatically so the
        site stays readable.
      </span>

      <form action={formAction} className="mt-4 flex flex-col gap-4" data-testid="custom-theme-form">
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-3 text-sm font-medium">
            Background
            <input
              type="color"
              name="background"
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              className="h-10 w-14 cursor-pointer rounded-lg border border-border bg-transparent p-0.5"
            />
            <span className="font-mono text-xs text-muted-foreground">{background}</span>
          </label>

          <label className="flex items-center gap-3 text-sm font-medium">
            Accent
            <input
              type="color"
              name="accent"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="h-10 w-14 cursor-pointer rounded-lg border border-border bg-transparent p-0.5"
            />
            <span className="font-mono text-xs text-muted-foreground">{accent}</span>
          </label>
        </div>

        {/* Live preview of the derived palette, built the same way the real page will be. */}
        <div
          className="flex items-center gap-3 rounded-xl border p-3"
          style={{ background: preview.background, borderColor: preview.border }}
        >
          <div className="rounded-lg px-3 py-2 text-sm font-semibold" style={{ background: preview.card, color: preview.cardForeground }}>
            Card text
          </div>
          <div
            className="rounded-full px-3 py-1.5 text-sm font-semibold"
            style={{ background: preview.accent, color: preview.accentForeground }}
          >
            Button
          </div>
          <span className="text-sm font-semibold" style={{ color: preview.accentStrong }}>
            Link text
          </span>
          <span className="text-sm" style={{ color: preview.foreground }}>
            Body text
          </span>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="self-start rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {pending ? "Saving…" : isActive ? "Save changes" : "Use this scheme"}
        </button>
        {result && !pending ? (
          <p role="status" className={`self-start rounded-lg px-3 py-2 text-sm font-medium ${result.ok ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200" : "bg-red-50 text-red-800 ring-1 ring-red-200"}`}>
            {result.message}
          </p>
        ) : null}
      </form>
    </div>
  );
}
