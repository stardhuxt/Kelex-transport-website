/**
 * True when a sign-in check failed because the database could not be reached
 * (a network problem or a server error), rather than because nobody is signed in.
 * In that case the admin should see a "try again in a minute" message, not be
 * sent back to the login page.
 */
export function authUnreachable(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const e = error as { name?: string; status?: number };
  return e.name === "AuthRetryableFetchError" || e.status === 0 || (typeof e.status === "number" && e.status >= 500);
}
