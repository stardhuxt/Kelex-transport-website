/**
 * Shown immediately while the homepage's data is still loading (first visit,
 * slow connection, or the dev server compiling the route for the first
 * time), so the tab never sits on a blank/black screen with nothing in it.
 */
export default function Loading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
        <p className="text-sm">Loading Kelex Transport…</p>
      </div>
    </div>
  );
}
