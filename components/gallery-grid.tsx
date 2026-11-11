"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

export type GalleryPhoto = { id: string; src: string; alt: string; caption: string | null };

/** How many photos show at first, and how many more each "Show more" click adds. */
const PAGE_SIZE = 6;

/**
 * The homepage photo gallery: an even grid (every tile the same shape, so
 * nothing looks scattered), a "Show more" button so the page doesn't open
 * with every photo at once, and a full-screen viewer when a photo is clicked.
 */
export function GalleryGrid({ photos }: { photos: GalleryPhoto[] }) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const shown = photos.slice(0, visible);
  const remaining = photos.length - shown.length;

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (delta: number) => setOpenIndex((i) => (i === null ? i : (i + delta + photos.length) % photos.length)),
    [photos.length],
  );

  // While the viewer is open: Esc closes, arrow keys move, and the page behind doesn't scroll.
  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [openIndex, close, step]);

  const open = openIndex === null ? null : photos[openIndex];

  return (
    <>
      <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p, i) => (
          <li key={p.id}>
            <figure className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted shadow-md">
              <button
                type="button"
                onClick={() => setOpenIndex(i)}
                aria-label={`Enlarge photo: ${p.alt}`}
                className="absolute inset-0 block h-full w-full cursor-zoom-in"
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </button>
              {p.caption ? (
                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-10 text-sm font-medium text-white">
                  {p.caption}
                </figcaption>
              ) : null}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 text-xs font-semibold text-white shadow"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Enlarge
              </span>
            </figure>
          </li>
        ))}
      </ul>

      {remaining > 0 ? (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground shadow-sm hover:brightness-95"
          >
            Show more photos ({remaining} more)
          </button>
        </div>
      ) : photos.length > PAGE_SIZE ? (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible(PAGE_SIZE)}
            className="rounded-full border border-border px-6 py-3 text-sm font-semibold hover:bg-muted"
          >
            Show fewer
          </button>
        </div>
      ) : null}

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 sm:p-10"
          onClick={close}
        >
          <div className="relative h-full w-full" onClick={(e) => e.stopPropagation()}>
            <Image key={open.id} src={open.src} alt={open.alt} fill sizes="100vw" className="object-contain" priority />
          </div>

          {open.caption ? (
            <p className="pointer-events-none absolute inset-x-0 bottom-4 px-16 text-center text-sm font-medium text-white">
              {open.caption}
            </p>
          ) : null}
          <p className="pointer-events-none absolute left-4 top-5 text-sm font-medium text-white/80">
            {openIndex! + 1} / {photos.length}
          </p>

          <button
            type="button"
            onClick={close}
            aria-label="Close photo"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          {photos.length > 1 ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
