"use client";

import Link from "next/link";

/** Shown inside the admin area if a page can't load (for example, the database is briefly unreachable). */
export default function AdminErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="font-serif text-2xl font-semibold">The admin system can&apos;t be reached right now</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Nothing has been lost. Please wait a minute and try again. The public website keeps working in the meantime.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Try again
        </button>
        <Link href="/" className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-muted">
          View the website
        </Link>
      </div>
    </div>
  );
}
