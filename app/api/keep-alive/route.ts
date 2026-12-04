import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { purgeExpiredRemovedMedia } from "@/lib/media-cleanup";

/**
 * Keeps the free Supabase database from pausing.
 *
 * Supabase pauses a free project after about a week with too little
 * database activity. Vercel calls this route once a day (see the "crons"
 * entry in vercel.json), and each call makes one small read from the
 * database, which counts as activity. It reads only the site's colour
 * setting, which is public anyway.
 *
 * The same daily call also deletes, for good, any photo that was removed in
 * the admin area more than 5 days ago.
 */
export async function GET() {
  // If a CRON_SECRET is set in Vercel, only Vercel's own scheduled call
  // (which sends that secret) is accepted. Without one, the route is open,
  // which is harmless because it only does a tiny public read.
  const secret = process.env.CRON_SECRET;
  const auth = (await headers()).get("authorization");
  if (secret && auth !== `Bearer ${secret}`) {
    return Response.json({ ok: false, error: "unauthorised" }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return Response.json({ ok: false, error: "Supabase settings are missing" }, { status: 500 });
  }

  try {
    const res = await fetch(`${url}/rest/v1/site_settings?select=theme&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    const deletedPhotos = res.ok
      ? await purgeExpiredRemovedMedia(createClient(url, key, { auth: { persistSession: false } }))
      : 0;
    return Response.json(
      {
        ok: res.ok,
        database: res.ok ? "reachable" : `responded ${res.status}`,
        deletedPhotos,
        at: new Date().toISOString(),
      },
      { status: res.ok ? 200 : 502 },
    );
  } catch {
    return Response.json({ ok: false, database: "unreachable", at: new Date().toISOString() }, { status: 502 });
  }
}
