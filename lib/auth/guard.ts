import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/db/types";
import { authUnreachable } from "@/lib/auth/reachable";

/**
 * Every admin page and Server Action calls this first. It throws the visitor
 * back to the login page unless they're signed in AND have a row in
 * `profiles` (created automatically on sign-up, but accounts are never
 * self-service here: see app/login/page.tsx for why there is no public
 * sign-up form, only sign-in).
 */
export async function requireStaff(): Promise<Profile> {
  // Admin pages are always built fresh for the signed-in person.
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (!user && authUnreachable(error)) throw new Error("The admin system can't be reached right now.");
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!profile) redirect("/login");

  return profile as Profile;
}
