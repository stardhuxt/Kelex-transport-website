"use client";

import { saveSectionAction } from "@/lib/actions/sections";
import { ImagePickerField } from "@/components/admin/image-picker";
import { Button } from "@/components/ui/button";
import type { ImageOption, SiteSection } from "@/lib/db/types";

const SECTION_LABEL: Record<SiteSection["type"], string> = {
  hero: "Main slideshow story",
  impact: "Our numbers (the label and heading above the four numbers)",
  why_us: "Why choose us (intro text only; the boxes are on their own page)",
  about: "Who we are",
  gallery: "Photo gallery (intro text only; photos come from the Photos library)",
  updates: "Latest updates (intro text)",
  get_involved: "Ready to travel with us (closing call to action)",
  text: "Extra section",
  departures: "Departure board (heading and intro; the buses are on the Departures page)",
};

export function SectionForm({ section, mediaOptions }: { section: SiteSection; mediaOptions: ImageOption[] }) {
  const b = section.body;
  const showImage = ["get_involved", "text"].includes(section.type);
  const showCta = ["hero", "text"].includes(section.type);
  const showSecondary = section.type === "hero";
  const showAbout = section.type === "about";
  const showContact = section.type === "get_involved";

  return (
    <form action={saveSectionAction} className="space-y-4">
      <input type="hidden" name="id" value={section.id} />
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{SECTION_LABEL[section.type]}</p>

      <div>
        <label className="mb-1.5 block text-sm font-medium">Small label above the heading (optional)</label>
        <input name="eyebrow" defaultValue={b.eyebrow ?? ""} className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">Heading</label>
        <input name="heading" defaultValue={b.heading ?? ""} className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">Paragraph</label>
        <textarea name="text" defaultValue={b.text ?? ""} rows={3} className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30" />
      </div>

      {showAbout ? (
        <>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Route stops, in order, separated by commas</label>
            <input
              name="roadmap"
              defaultValue={(b.roadmap ?? []).join(", ")}
              placeholder="Accra, Lomé, Cotonou, Lagos"
              className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Accra, Lomé, Cotonou and Lagos show their country flag. Any other stop shows its name on its own.
            </p>
          </div>
        </>
      ) : null}

      {showCta ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Button text</label>
            <input name="cta_label" defaultValue={b.cta_label ?? ""} className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Button link</label>
            <input name="cta_href" defaultValue={b.cta_href ?? ""} className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        </div>
      ) : null}
      {showSecondary ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Second button text</label>
            <input name="secondary_label" defaultValue={b.secondary_label ?? ""} className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Second button link</label>
            <input name="secondary_href" defaultValue={b.secondary_href ?? ""} className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        </div>
      ) : null}
      {showContact ? (
        <div>
          <label className="mb-1.5 block text-sm font-medium">Buttons, one per line, written as: Button text | link</label>
          <textarea
            name="items"
            rows={4}
            defaultValue={(b.items ?? []).map((item) => `${item.label} | ${item.href}`).join("\n")}
            placeholder={"Call the Accra office | tel:+233246907866\nEmail us | mailto:kelextransport@gmail.com"}
            className="block w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            For a phone number use tel:+233..., for email use mailto:name@example.com. Add or remove a line to add or
            remove a button.
          </p>
        </div>
      ) : null}

      {showImage ? (
        <ImagePickerField name="image_asset_id" label="Background photo (optional)" options={mediaOptions} defaultValue={section.image_asset_id} />
      ) : null}

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked={section.published} className="h-4 w-4" />
        Show this section on the website
      </label>

      <Button type="submit">Save changes</Button>
    </form>
  );
}
