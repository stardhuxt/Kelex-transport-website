"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error: string | null };

/**
 * Sign-in only. There is deliberately no public sign-up action: this app's
 * admin area has real write access to the whole site, so accounts are
 * created by a current admin from inside /admin (or, for the very first
 * account, once by hand in the Supabase dashboard) rather than anyone who
 * visits /login being able to create one for themselves.
 */
/**
 * TEMPORARY, while the site is still being finalised: short usernames that
 * stand in for a full email address on the login form. Remove this (and set
 * a strong password) before the site goes live.
 */
const TEMP_USERNAMES: Record<string, string> = {
  admin: "test-admin@kelex.local",
};

export async function signIn(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const typed = String(formData.get("email") ?? "").trim();
  const email = TEMP_USERNAMES[typed.toLowerCase()] ?? typed;
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/admin");

  if (!email || !password) {
    return { error: "Enter your username and password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: "That username and password don't match an account we have." };
  }

  redirect(next.startsWith("/") ? next : "/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
