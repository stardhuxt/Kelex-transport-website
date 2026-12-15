import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth/guard";
import { signOut } from "@/lib/actions/auth";

// Every admin page reads the signed-in user's session and live database
// rows on each request; none of it can be part of the static shell.
export const instant = false;

export const metadata: Metadata = {
  title: "Admin | Kelex Transport Ltd",
  robots: { index: false, follow: false },
};

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/departures", label: "Departures" },
  { href: "/admin/sections", label: "Homepage sections" },
  { href: "/admin/highlights", label: "Why choose us" },
  { href: "/admin/media", label: "Photos" },
  { href: "/admin/appearance", label: "Appearance" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireStaff();

  return (
    <div className="min-h-screen bg-secondary/40">
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <nav className="flex flex-wrap items-center gap-1">
            <Link
              href="/"
              className="mr-2 inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 11l9-8 9 8M5 10v10h14V10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Home
            </Link>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-foreground/80 hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span>Signed in as Admin</span>
            <form action={signOut}>
              <button type="submit" className="rounded-full border border-border px-3 py-1.5 font-medium hover:bg-muted">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </div>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
