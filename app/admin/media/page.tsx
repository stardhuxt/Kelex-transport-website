import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mediaUrl } from "@/lib/storage/media";
import { purgeExpiredRemovedMedia } from "@/lib/media-cleanup";
import { UploadPhoto } from "@/components/admin/upload-photo";
import { PhotoLibrary } from "@/components/admin/photo-library";
import { RemovedPhotoActions } from "@/components/admin/removed-photo-actions";
import { REMOVED_PHOTO_DAYS, type MediaAsset } from "@/lib/db/types";

const DAY_MS = 24 * 60 * 60 * 1000;

/** How long a removed photo has left before it is deleted for good. */
function deletionNote(deletedAt: string): string {
  const now = Date.now();
  const due = new Date(deletedAt).getTime() + REMOVED_PHOTO_DAYS * DAY_MS;
  const daysLeft = Math.ceil((due - now) / DAY_MS);
  const date = new Date(due).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  if (daysLeft <= 0) return "Will be deleted for good within the next day.";
  return `Deletes automatically in ${daysLeft} day${daysLeft === 1 ? "" : "s"} (on ${date}).`;
}

export default async function MediaLibraryPage() {
  await connection();
  const supabase = await createClient();

  // Clear out anything that has been in "Removed" for more than the waiting period.
  await purgeExpiredRemovedMedia(supabase);

  const { data } = await supabase
    .from("media_assets")
    .select("*")
    .order("position", { ascending: true, nullsFirst: false })
    .order("created_at");
  const photos = (data ?? []) as MediaAsset[];
  const active = photos.filter((p) => !p.deleted_at);
  const removed = photos
    .filter((p) => p.deleted_at)
    .sort((a, b) => (b.deleted_at ?? "").localeCompare(a.deleted_at ?? ""));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-semibold">Photos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every photo here with the permission box ticked shows in the homepage gallery, in the order below.
        </p>
      </div>

      <UploadPhoto />

      <PhotoLibrary photos={active} />

      {removed.length > 0 ? (
        <div>
          <h2 className="font-serif text-lg font-semibold">Removed ({removed.length})</h2>
          <p className="text-sm text-muted-foreground">
            Removed photos are no longer on the website. Each one is deleted for good {REMOVED_PHOTO_DAYS} days after
            it was removed. Bring one back if you removed it by mistake, or delete it for good now.
          </p>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {removed.map((photo) => (
              <li key={photo.id} className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="relative aspect-[3/2] bg-muted opacity-70">
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                  <img src={mediaUrl(photo)} alt="" className="h-full w-full object-cover grayscale" />
                </div>
                <div className="space-y-2 p-4">
                  <p className="text-sm">{photo.alt_text}</p>
                  <p className="text-xs font-medium text-muted-foreground">{deletionNote(photo.deleted_at!)}</p>
                  <RemovedPhotoActions id={photo.id} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
