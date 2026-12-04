import type { Metadata } from "next";
// Self-hosted (not next/font/google) so the build never depends on reaching
// Google's font CDN at build time.
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/oswald";
import "./globals.css";
import { BRAND } from "@/lib/brand";
import { CustomCursor } from "@/components/custom-cursor";
import { HeaderShell } from "@/components/header-shell";
import { SiteFooter } from "@/components/site-footer";
import { getSiteSettings } from "@/lib/theme";
import { deriveCustomPalette } from "@/lib/color";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kelex-transport-website.vercel.app";
const SITE_TITLE = `Kelex Transport Ltd | ${BRAND.tagline}`;
const SITE_DESCRIPTION =
  "Safe, reliable mini-bus travel between Ghana, Togo, Benin and Nigeria, every day of the week. Offices in Accra, Lagos and Umuahia.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  // What WhatsApp, Facebook and other apps show when the site's link is shared.
  openGraph: {
    type: "website",
    siteName: "Kelex Transport Ltd",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_GB",
    images: [{ url: "/images/share-preview.jpg", width: 1200, height: 630, alt: "A Kelex Transport mini-bus on the road" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/images/share-preview.jpg"],
  },
};

// The colour scheme (lib/theme.ts) is read fresh on every request so a
// change made in /admin/appearance shows up immediately for everyone.
export const instant = false;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSettings();
  const { theme } = settings;

  // The four built-in themes have their palettes hardcoded in globals.css as
  // `:root[data-theme="..."]` blocks. "custom" has no fixed palette — it's
  // derived at request time from the admin's two colour picks — so its
  // overrides are injected here as an inline <style> tag instead.
  const customPalette =
    theme === "custom" ? deriveCustomPalette(settings.custom_background ?? "#16364f", settings.custom_accent) : null;

  return (
    <html lang="en" data-theme={theme} className="h-full antialiased">
      <head>
        {customPalette ? (
          <style
            id="custom-theme-vars"
            // Scoped to [data-theme="custom"] so it only ever applies when the
            // admin has actually chosen the custom scheme.
            dangerouslySetInnerHTML={{
              __html: `:root[data-theme="custom"]{--background:${customPalette.background};--foreground:${customPalette.foreground};--card:${customPalette.card};--card-foreground:${customPalette.cardForeground};--secondary:${customPalette.secondary};--secondary-foreground:${customPalette.secondaryForeground};--muted:${customPalette.muted};--muted-foreground:${customPalette.mutedForeground};--accent:${customPalette.accent};--accent-foreground:${customPalette.accentForeground};--accent-strong:${customPalette.accentStrong};--destructive:${customPalette.destructive};--border:${customPalette.border};--ring:${customPalette.ring};--surface-0:${customPalette.surface0};--surface-1:${customPalette.surface1};--surface-2:${customPalette.surface2};}`,
            }}
          />
        ) : null}
      </head>
      <body className="min-h-full flex flex-col">
        <CustomCursor />
        <HeaderShell />
        <main className="flex-1">{children}</main>
        <SiteFooter
          phones={["+233 24 690 7866", "+234 805 890 0683"]}
          emails={["kelextransport@gmail.com"]}
        />
      </body>
    </html>
  );
}
