import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { SHOW_FOR_MS } from "@/lib/departures";

function freshSince() {
  return new Date(Date.now() - SHOW_FOR_MS).toISOString();
}

export default async function AdminDashboard() {
  await connection();
  const supabase = await createClient();
  const [sections, highlights, media, pendingMedia, liveBuses] = await Promise.all([
    supabase.from("site_sections").select("id", { count: "exact", head: true }).neq("type", "updates"),
    supabase.from("service_highlights").select("id", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("media_assets").select("id", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("media_assets").select("id", { count: "exact", head: true }).eq("rights_confirmed", false).is("deleted_at", null),
    supabase.from("bus_departures").select("id", { count: "exact", head: true }).gt("updated_at", freshSince()),
  ]);

  const cards = [
    { href: "/admin/departures", label: "Departures", count: liveBuses.count ?? 0, note: "Buses on the website now. Post today's times here." },
    { href: "/admin/sections", label: "Homepage sections", count: sections.count ?? 0, note: "Edit wording, photos and the order they appear in." },
    { href: "/admin/highlights", label: "Why choose us", count: highlights.count ?? 0, note: "The coloured boxes on the homepage." },
    { href: "/admin/media", label: "Photos", count: media.count ?? 0, note: pendingMedia.count ? `${pendingMedia.count} waiting on a permission check` : "All photos checked" },
  ];
  const links = [
    { href: "/admin/appearance", label: "Appearance", note: "Change the site's colour scheme." },
    { href: "/", label: "View the website", note: "Open the public homepage." },
  ];

  return (
    <div>
      <h1 className="font-serif text-2xl font-semibold">Welcome back</h1>
      <p className="mt-1 text-sm text-muted-foreground">Everything here updates the live Kelex Transport website right away.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="rounded-2xl border border-border bg-card p-5 shadow-sm transition-transform hover:-translate-y-0.5">
            <p className="font-display text-3xl font-semibold text-foreground">{c.count}</p>
            <p className="mt-1 font-medium">{c.label}</p>
            <p className="mt-1 text-xs text-muted-foreground">{c.note}</p>
          </Link>
        ))}
        {links.map((c) => (
          <Link key={c.href} href={c.href} className="rounded-2xl border border-border bg-card p-5 shadow-sm transition-transform hover:-translate-y-0.5">
            <p className="font-medium">{c.label}</p>
            <p className="mt-1 text-xs text-muted-foreground">{c.note}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
