import type { NextConfig } from "next";

// Photos are served from the Supabase project the site is connected to.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      // Photos are shrunk in the browser to 2.5MB at most (lib/image-prep.ts)
      // before upload; this leaves room for the form's own overhead. Vercel
      // refuses anything over 4.5MB, so keep this below that.
      bodySizeLimit: "4mb",
    },
  },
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
      ...(supabaseUrl
        ? [
            {
              protocol: supabaseUrl.protocol.replace(":", "") as "http" | "https",
              hostname: supabaseUrl.hostname,
              port: supabaseUrl.port,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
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
