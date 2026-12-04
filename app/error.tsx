"use client";

import Link from "next/link";

/** Shown if a page fails to load, instead of a bare browser error. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-28">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-3xl font-semibold">Something went wrong</h1>
        <p className="mt-3 text-muted-foreground">
          This page couldn&apos;t load just now. Please try again. If it keeps happening, call us and we&apos;ll help
          straight away.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground hover:brightness-95"
          >
            Try again
          </button>
          <Link href="/" className="rounded-full border border-border px-6 py-3 text-sm font-semibold hover:bg-muted">
            Go to the homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
