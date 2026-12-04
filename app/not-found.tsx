import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-28">
      <div className="max-w-md text-center">
        <p className="font-display text-6xl font-semibold text-accent-strong">404</p>
        <h1 className="mt-4 font-serif text-3xl font-semibold">This page doesn&apos;t exist</h1>
        <p className="mt-3 text-muted-foreground">
          The link may be old or mistyped. Everything about our trips is on the homepage.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground hover:brightness-95"
          >
            Go to the homepage
          </Link>
          <a
            href="tel:+233246907866"
            className="rounded-full border border-border px-6 py-3 text-sm font-semibold hover:bg-muted"
          >
            Call the Accra office
          </a>
        </div>
      </div>
    </div>
  );
}
