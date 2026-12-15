import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authUnreachable } from "@/lib/auth/reachable";

/**
 * Runs on every request to keep the Supabase auth session's cookies fresh.
 * This replaces the old `middleware.ts` convention (renamed to `proxy.ts` in
 * this Next.js version; the `edge` runtime option no longer exists here, so
 * this always runs on `nodejs`, which is what Supabase's SSR helpers expect
 * anyway).
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  // Touching the session is what actually refreshes an expiring token and
  // rewrites the cookie; without this call the cookie just goes stale.
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  // Keep the admin area behind a login, but let the login page itself through.
  // If the database simply can't be reached, don't log the admin out: the
  // admin pages show a "try again in a minute" message instead.
  if (request.nextUrl.pathname.startsWith("/admin") && !user && !authUnreachable(error)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
