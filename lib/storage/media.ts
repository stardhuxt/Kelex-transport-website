import type { MediaAsset } from "@/lib/db/types";

const BUCKET = "media";

/**
 * Builds the public URL for a photo: one uploaded to the "media" Supabase
 * Storage bucket, or one of the photos bundled with the site (see STATIC_PREFIX).
 * Needs NEXT_PUBLIC_SUPABASE_URL to be set; until then this returns the raw
 * storage path, which is harmless (nothing calls this unless rights_confirmed
 * is true, and an unset env var will simply fail to load the photo rather
 * than show someone else's).
 */
/** Photos that ship with the site itself (in /public) are stored as "static:/gallery/name.jpg". */
const STATIC_PREFIX = "static:";

export function mediaUrl(asset: MediaAsset): string {
  if (asset.storage_path.startsWith(STATIC_PREFIX)) return asset.storage_path.slice(STATIC_PREFIX.length);
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return asset.storage_path;
  return `${base}/storage/v1/object/public/${BUCKET}/${asset.storage_path}`;
}
