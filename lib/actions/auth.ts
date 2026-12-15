"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** `username` is sent back so the form keeps it after a wrong password. */
export type AuthState = { error: string | null; username?: string };

/**
 * Sign-in only. There is deliberately no public sign-up action: this app's
 * admin area has real write access to the whole site, so accounts are
 * created by a current admin from inside /admin (or, for the very first
 * account, once by hand in the Supabase dashboard) rather than anyone who
 * visits /login being able to create one for themselves.
 */
/**
 * Usernames that can be typed on the login form instead of the account's
 * email address. The "admin" account's email is internal (".local" addresses
 * never receive mail); people only ever see and type "admin".
 */
const USERNAMES: Record<string, string> = {
  admin: "admin@kelex.local",
};

export async function signIn(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const typed = String(formData.get("email") ?? "").trim();
  const email = USERNAMES[typed.toLowerCase()] ?? typed;
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/admin");

  if (!email || !password) {
    return { error: "Enter your username and password.", username: typed };
  }

  const supabase = await createClient();
  let error: { status?: number; code?: string } | null = null;
  try {
    ({ error } = await supabase.auth.signInWithPassword({ email, password }));
  } catch {
    error = { status: 0 };
  }

  if (error) {
    // A wrong username or password comes back as 400; anything else means the
    // database could not be reached (for example, if it has been paused).
    const wrongDetails = error.status === 400 || error.code === "invalid_credentials";
    return {
      error: wrongDetails
        ? "That username and password don't match. Please check them and try again."
        : "The admin system can't be reached right now. Please wait a minute and try again.",
      username: typed,
    };
  }

  // Only ever return to a page on this site ("//other-site.com" would leave it).
  redirect(next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
