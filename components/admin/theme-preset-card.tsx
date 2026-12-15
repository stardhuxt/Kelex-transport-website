"use client";

import { useActionState } from "react";
import { saveThemeAction, type ThemeFormState } from "@/lib/actions/theme";

type Option = { value: string; label: string; description: string; swatch: string[] };

/** One ready-made colour scheme. Clicking the card switches the whole site to it straight away. */
export function ThemePresetCard({ option, isActive }: { option: Option; isActive: boolean }) {
  const [result, formAction, pending] = useActionState<ThemeFormState, FormData>(saveThemeAction, null);

  return (
    <form action={formAction} className="h-full">
      <input type="hidden" name="theme" value={option.value} />
      <button
        type="submit"
        disabled={isActive || pending}
        aria-pressed={isActive}
        className={`h-full w-full rounded-2xl border p-4 text-left transition-colors disabled:cursor-default ${
          isActive ? "border-primary ring-2 ring-primary/40" : "border-border hover:border-primary/60"
        } ${pending ? "opacity-70" : ""}`}
      >
        <span className="flex gap-1.5" aria-hidden="true">
          {option.swatch.map((c, i) => (
            <span key={i} className="h-8 w-8 rounded-full border border-white/10" style={{ background: c }} />
          ))}
        </span>
        <span className="mt-3 block font-serif text-lg font-semibold">
          {option.label}
          {isActive ? (
            <span className="ml-2 rounded-full bg-primary px-2 py-0.5 align-middle font-sans text-xs font-semibold text-primary-foreground">Active</span>
          ) : pending ? (
            <span className="ml-2 align-middle font-sans text-xs font-semibold text-muted-foreground">Applying…</span>
          ) : null}
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">{option.description}</span>
        {result && !result.ok && !pending ? (
          <span role="status" className="mt-2 block rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-800 ring-1 ring-red-200">
            {result.message}
          </span>
        ) : null}
      </button>
    </form>
  );
}
