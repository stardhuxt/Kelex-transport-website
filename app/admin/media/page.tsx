import { createClient } from "@/lib/supabase/server";
import { mediaUrl } from "@/lib/storage/media";
import { UploadPhoto } from "@/components/admin/upload-photo";
import { saveMediaDetailsAction, softDeleteMediaFormAction, restoreMediaFormAction } from "@/lib/actions/media-form";
import type { MediaAsset } from "@/lib/db/types";

export default async function MediaLibraryPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("media_assets").select("*").order("created_at", { ascending: false });
  const photos = (data ?? []) as MediaAsset[];
  const active = photos.filter((p) => !p.deleted_at);
  const removed = photos.filter((p) => p.deleted_at);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-semibold">Photos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every photo here with the permission box ticked shows in the homepage gallery, oldest first. Remove one and it leaves the gallery; nothing else moves.
        </p>
      </div>

      <UploadPhoto />

      <div>
        <h2 className="font-serif text-lg font-semibold">Library ({active.length})</h2>
        <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {active.map((photo) => (
            <PhotoCard key={photo.id} photo={photo} />
          ))}
        </ul>
        {active.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No photos yet. Upload the first one above.</p> : null}
      </div>

      {removed.length > 0 ? (
        <div>
          <h2 className="font-serif text-lg font-semibold">Removed ({removed.length})</h2>
          <p className="text-sm text-muted-foreground">Nothing is deleted straight away. Bring a photo back if you removed it by mistake.</p>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {removed.map((photo) => (
              <li key={photo.id} className="overflow-hidden rounded-2xl border border-border bg-card opacity-70">
                <div className="relative aspect-[3/2] bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                  <img src={mediaUrl(photo)} alt="" className="h-full w-full object-cover grayscale" />
                </div>
                <div className="space-y-2 p-4">
                  <p className="text-sm">{photo.alt_text}</p>
                  <form action={restoreMediaFormAction}>
                    <input type="hidden" name="id" value={photo.id} />
                    <button type="submit" className="rounded-full border border-foreground/40 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-foreground/5">
                      Bring back
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function PhotoCard({ photo }: { photo: MediaAsset }) {
  return (
    <li className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="relative aspect-[3/2] bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
        <img src={mediaUrl(photo)} alt="" className="h-full w-full object-cover" />
        {!photo.rights_confirmed ? (
          <span className="absolute left-2 top-2 rounded-full bg-destructive px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
            Needs permission check
          </span>
        ) : null}
      </div>
      <form action={saveMediaDetailsAction} className="space-y-2 p-4">
        <input type="hidden" name="id" value={photo.id} />
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Description</label>
          <input
            name="alt_text"
            defaultValue={photo.alt_text}
            className="block w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Caption shown on the site (optional)</label>
          <input
            name="caption"
            defaultValue={photo.caption ?? ""}
            className="block w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <label className="flex items-start gap-2 text-xs">
          <input type="checkbox" name="rights_confirmed" defaultChecked={photo.rights_confirmed} className="mt-0.5 h-3.5 w-3.5" />
          We have permission to use this photo
        </label>
        <div className="flex gap-2 pt-1">
          <button type="submit" className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
            Save
          </button>
          <button
            type="submit"
            formAction={softDeleteMediaFormAction}
            className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:border-destructive hover:text-destructive"
          >
            Remove
          </button>
        </div>
      </form>
    </li>
  );
}
