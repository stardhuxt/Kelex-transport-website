import { createClient } from "@/lib/supabase/server";
import { mediaUrl } from "@/lib/storage/media";
import { HighlightForm } from "@/components/admin/highlight-form";
import { moveHighlightAction, restoreHighlightAction } from "@/lib/actions/highlights";
import type { ImageOption, MediaAsset, ServiceHighlight } from "@/lib/db/types";

export default async function HighlightsPage() {
  const supabase = await createClient();
  const [{ data: highlightsData }, { data: mediaData }] = await Promise.all([
    supabase.from("service_highlights").select("*").order("position"),
    supabase.from("media_assets").select("*").eq("rights_confirmed", true).is("deleted_at", null).order("created_at", { ascending: false }),
  ]);

  const all = (highlightsData ?? []) as ServiceHighlight[];
  const active = all.filter((h) => !h.deleted_at);
  const removed = all.filter((h) => h.deleted_at);
  const media = (mediaData ?? []) as MediaAsset[];
  const mediaOptions: ImageOption[] = media.map((m) => ({ value: m.id, label: m.alt_text, url: mediaUrl(m) }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-semibold">Why choose us</h1>
        <p className="mt-1 text-sm text-muted-foreground">The coloured boxes on the homepage, in the order they appear.</p>
      </div>

      <details className="rounded-2xl border border-border bg-card p-5">
        <summary className="cursor-pointer font-serif text-lg font-semibold">Add a new one</summary>
        <div className="mt-4">
          <HighlightForm mediaOptions={mediaOptions} />
        </div>
      </details>

      <ul className="space-y-4">
        {active.map((h, i) => (
          <li key={h.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">
                {h.published ? "Visible" : "Hidden"} · position {i + 1} of {active.length}
              </p>
              <div className="flex gap-2">
                <form action={moveHighlightAction}>
                  <input type="hidden" name="id" value={h.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button type="submit" disabled={i === 0} className="rounded-full border border-border px-2.5 py-1 text-xs disabled:opacity-30">
                    ↑ Move up
                  </button>
                </form>
                <form action={moveHighlightAction}>
                  <input type="hidden" name="id" value={h.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button type="submit" disabled={i === active.length - 1} className="rounded-full border border-border px-2.5 py-1 text-xs disabled:opacity-30">
                    ↓ Move down
                  </button>
                </form>
              </div>
            </div>
            <HighlightForm highlight={h} mediaOptions={mediaOptions} />
          </li>
        ))}
      </ul>

      {removed.length > 0 ? (
        <div>
          <h2 className="font-serif text-lg font-semibold">Removed</h2>
          <p className="text-sm text-muted-foreground">Nothing is deleted straight away.</p>
          <ul className="mt-3 space-y-2">
            {removed.map((h) => (
              <li key={h.id} className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 opacity-70">
                <span className="text-sm">{h.name}</span>
                <form action={restoreHighlightAction}>
                  <input type="hidden" name="id" value={h.id} />
                  <button type="submit" className="rounded-full border border-foreground/40 px-3 py-1 text-xs font-medium text-foreground hover:bg-foreground/5">
                    Bring back
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
