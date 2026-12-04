import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kelex-transport-website.vercel.app";

/** Search engines may list the public homepage, never the admin, login or internal pages. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/login", "/api"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
