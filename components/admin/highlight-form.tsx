"use client";

import { useState } from "react";
import { saveHighlightAction, softDeleteHighlightAction } from "@/lib/actions/highlights";
import { ImagePickerField } from "@/components/admin/image-picker";
import { ListEditor } from "@/components/admin/list-editor";
import { ACCENTS, accentByName } from "@/lib/brand";
import { ICONS, ICON_OPTIONS, type IconName } from "@/components/icons";
import { Button } from "@/components/ui/button";
import type { ImageOption } from "@/lib/db/types";
import type { ServiceHighlight } from "@/lib/db/types";

export function HighlightForm({
  highlight,
  mediaOptions,
}: {
  highlight?: ServiceHighlight;
  mediaOptions: ImageOption[];
}) {
  const [name, setName] = useState(highlight?.name ?? "");
  const [summary, setSummary] = useState(highlight?.summary ?? "");
  const [accentName, setAccentName] = useState<string>(highlight?.accent ?? ACCENTS[0].name);
  const [icon, setIcon] = useState<IconName>((highlight?.icon as IconName) ?? ICON_OPTIONS[0].value);
  const a = accentByName(accentName);

  return (
    <form action={saveHighlightAction} className="grid gap-5 lg:grid-cols-[1fr_220px]">
      {highlight ? <input type="hidden" name="id" value={highlight.id} /> : null}
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Name</label>
          <input
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">One-line summary</label>
          <input
            name="summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Colour</label>
            <select
              name="accent"
              value={accentName}
              onChange={(e) => setAccentName(e.target.value)}
              className="block w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {ACCENTS.map((opt) => (
                <option key={opt.name} value={opt.name}>
                  {opt.name[0].toUpperCase() + opt.name.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Icon</label>
            <select
              name="icon"
              value={icon}
              onChange={(e) => setIcon(e.target.value as IconName)}
              className="block w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ImagePickerField
          name="image_asset_id"
          label="Photo (optional; the colour and icon show instead if left blank)"
          options={mediaOptions}
          defaultValue={highlight?.image_asset_id ?? null}
        />

        <ListEditor
          name="details"
          label="Extra details (optional)"
          defaultItems={highlight?.details ?? []}
          addLabel="Add a detail"
          placeholder="For example: Air-conditioned on every trip"
        />

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" defaultChecked={highlight?.published ?? true} className="h-4 w-4" />
          Show on the website
        </label>

        <div className="flex flex-wrap gap-2">
          <Button type="submit">{highlight ? "Save changes" : "Add this"}</Button>
          {highlight ? (
            <button
              type="submit"
              formAction={softDeleteHighlightAction}
              className="rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:border-destructive hover:text-destructive"
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>

      {/* Live preview, same shape as the real homepage box */}
      <div>
        <p className="mb-1.5 text-sm font-medium">Preview</p>
        <div
          className="relative flex min-h-[220px] flex-col overflow-hidden rounded-2xl shadow-lg ring-1 ring-white/20"
          style={{ background: a.solid, color: a.on }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="absolute -right-6 -top-6 h-36 w-36 opacity-25"
          >
            <path d={ICONS[icon]} stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="relative mt-auto p-5">
            <span aria-hidden="true" className="mb-2 block h-0.5 w-7 bg-current opacity-80" />
            <h3 className="font-display text-lg font-semibold uppercase leading-tight">{name || "Name"}</h3>
            <p className="mt-1 text-xs opacity-90">{summary || "One-line summary"}</p>
          </div>
        </div>
      </div>
    </form>
  );
}
