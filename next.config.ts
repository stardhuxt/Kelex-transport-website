import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Photos (office/gallery/fleet shots) live in Supabase Storage's public
    // "media" bucket and are served from <project>.supabase.co. Scoped by
    // wildcard subdomain + exact path rather than one hardcoded project id,
    // so this keeps working if the Supabase project ever changes.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
