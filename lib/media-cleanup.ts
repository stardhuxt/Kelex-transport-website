import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Deletes, for good, every photo that was removed more than 5 days ago:
 * its file in Storage first, then its database record. Run by the daily
 * keep-alive job, and whenever an admin opens the Photos page.
 * Never throws: a failed clean-up is simply retried next time.
 */
export async function purgeExpiredRemovedMedia(supabase: SupabaseClient): Promise<number> {
  try {
    const { data: paths } = await supabase.rpc("expired_removed_media_paths");
    const files = (paths ?? []) as string[];
    if (files.length > 0) {
      const { error } = await supabase.storage.from("media").remove(files);
      // Keep the records if the files could not be removed, so nothing is left orphaned.
      if (error) return 0;
    }
    const { data: gone } = await supabase.rpc("purge_expired_removed_media");
    return typeof gone === "number" ? gone : 0;
  } catch {
    return 0;
  }
}
