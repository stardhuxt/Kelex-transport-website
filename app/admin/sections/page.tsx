import { createClient } from "@/lib/supabase/server";
import { mediaUrl } from "@/lib/storage/media";
import { SectionForm } from "@/components/admin/section-form";
import { moveSectionAction } from "@/lib/actions/sections";
import type { ImageOption, MediaAsset, SiteSection } from "@/lib/db/types";

/** Shown as a section's title here when it has no heading of its own. */
const SECTION_NAME: Partial<Record<SiteSection["type"], string>> = {
  impact: "Kelex by the numbers",
};

export default async function SectionsPage() {
  const supabase = await createClient();
  const [{ data: sectionsData }, { data: mediaData }] = await Promise.all([
    supabase.from("site_sections").select("*").order("position"),
    supabase.from("media_assets").select("*").eq("rights_confirmed", true).is("deleted_at", null).order("created_at", { ascending: false }),
  ]);

  // "Latest updates" only appears on the homepage once updates exist, and
  // there is nothing to add them with yet, so it isn't listed here.
  const sections = ((sectionsData ?? []) as SiteSection[]).filter((s) => s.type !== "updates");
  const media = (mediaData ?? []) as MediaAsset[];
  const mediaOptions: ImageOption[] = media.map((m) => ({ value: m.id, label: m.alt_text, url: mediaUrl(m) }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-semibold">Homepage sections</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The arrows change the order the sections appear in on the homepage. The main story, why us, who we are and gallery sections also feed the slideshow at the top.
        </p>
      </div>

      <ul className="space-y-4">
        {sections.map((section, i) => (
          <li key={section.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-lg font-semibold">{section.body.heading || SECTION_NAME[section.type] || section.slug}</h2>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">{section.published ? "Visible" : "Hidden"}</span>
                <form action={moveSectionAction}>
                  <input type="hidden" name="id" value={section.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button type="submit" disabled={i === 0} className="rounded-full border border-border px-2.5 py-1 text-xs disabled:opacity-30">
                    ↑
                  </button>
                </form>
                <form action={moveSectionAction}>
                  <input type="hidden" name="id" value={section.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button type="submit" disabled={i === sections.length - 1} className="rounded-full border border-border px-2.5 py-1 text-xs disabled:opacity-30">
                    ↓
                  </button>
                </form>
              </div>
            </div>
            <SectionForm section={section} mediaOptions={mediaOptions} />
          </li>
        ))}
      </ul>
    </div>
  );
}
