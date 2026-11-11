"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ICONS, type IconName } from "@/components/icons";

export type ShowcaseSlide = {
  id: string;
  eyebrow: string;
  /** Shown on the card, under the eyebrow */
  cardTitle: string;
  title: string;
  text?: string;
  image: { src: string; alt: string } | null;
  /**
   * Photo shown on this slide's small waiting card, when it should differ
   * from the full-screen photo. "contain" shows the whole picture (nothing
   * cropped); "cover" fills the card, anchored at `position`.
   */
  cardImage?: { src: string; fit: "cover" | "contain"; position?: string; background?: string };
  /** Brand colour used when there is no photo set for this slide yet */
  color: string;
  icon: IconName;
  cta?: { label: string; href: string };
  secondary?: { label: string; href: string };
};

const INTERVAL_MS = 7000;
const OPEN_MS = 900;

/**
 * Full-screen "timed cards" showcase. The active slide fills the screen; the others wait
 * as cards on the right. Every few seconds the next card grows to become the background.
 * Visitors can pause it, use the arrows or click a card. With reduced motion it does not
 * play on its own.
 */
export function HeroShowcase({ slides }: { slides: ShowcaseSlide[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [opening, setOpening] = useState<{ index: number; rect: DOMRect } | null>(null);
  // After a card has grown into place, swap the background instantly instead of fading
  const [instant, setInstant] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const openingRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const total = slides.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const target = ((index % total) + total) % total;
      if (target === active || opening) return;
      const card = cardRefs.current.get(target);
      const section = sectionRef.current;
      if (reduceMotion || !card || !section) {
        setInstant(false);
        setActive(target);
        return;
      }
      const c = card.getBoundingClientRect();
      const s = section.getBoundingClientRect();
      // A card scrolled out of view cannot grow from where it sits, so just fade instead
      if (c.right < s.left || c.left > s.right || c.width === 0) {
        setInstant(false);
        setActive(target);
        return;
      }
      setOpening({ index: target, rect: new DOMRect(c.left - s.left, c.top - s.top, c.width, c.height) });
    },
    [active, opening, reduceMotion, total],
  );

  // Grow the chosen card to fill the screen, then make it the active slide
  useLayoutEffect(() => {
    const el = openingRef.current;
    const section = sectionRef.current;
    if (!opening || !el || !section) return;
    const { rect } = opening;
    const anim = el.animate(
      [
        { left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.width}px`, height: `${rect.height}px`, borderRadius: "14px" },
        { left: "0px", top: "0px", width: `${section.clientWidth}px`, height: `${section.clientHeight}px`, borderRadius: "0px" },
      ],
      { duration: OPEN_MS, easing: "cubic-bezier(0.77, 0, 0.18, 1)", fill: "forwards" },
    );
    anim.finished
      .then(() => {
        setInstant(true);
        setActive(opening.index);
        setOpening(null);
      })
      .catch(() => setOpening(null));
    return () => anim.cancel();
  }, [opening]);

  if (total === 0) return null;

  const slide = slides[active];
  const running = !paused && !hovering && !reduceMotion && !opening && total > 1;
  // Cards show the slides that come next, in order
  const queue = Array.from({ length: total - 1 }, (_, i) => (active + 1 + i) % total);
  const number = String(active + 1).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Kelex Transport"
      className="relative isolate flex min-h-[640px] h-[100svh] flex-col overflow-hidden bg-surface-1 text-white"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHovering(false);
      }}
    >
      {/* Backgrounds: every slide is stacked, only the active one is visible */}
      {slides.map((s, i) => (
        <div
          key={s.id}
          aria-hidden="true"
          className={cn(
            "absolute inset-0 -z-20 transition-opacity",
            instant ? "duration-0" : "duration-700",
            i === active ? "opacity-100" : "opacity-0",
          )}
        >
          <SlideVisual slide={s} priority={i === 0} large zoom={i === active && !reduceMotion} />
        </div>
      ))}

      {/* The card that is growing into the next background */}
      {opening ? (
        <div ref={openingRef} aria-hidden="true" className="absolute -z-10 overflow-hidden shadow-2xl">
          <SlideVisual slide={slides[opening.index]} large />
        </div>
      ) : null}

      {/* Shade so text stays readable on any photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/50 to-black/15"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
      {/* The header sits transparent over this on load, so the nav links need
          their own contrast here regardless of how bright the top of the
          photo is (a bright sky, say) — independent of the side/bottom shades above. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/55 to-transparent" />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end gap-6 px-4 pb-5 pt-20 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:pb-24">
        {/* Words for the active slide */}
        <div key={slide.id} className="max-w-xl" aria-live={running ? "off" : "polite"}>
          <span className="mb-4 block h-0.5 w-8 bg-white animate-rise" aria-hidden="true" />
          <p className="text-base text-white/90 animate-rise [animation-delay:80ms]">{slide.eyebrow}</p>
          <h1
            className={cn(
              "mt-2 font-display font-semibold uppercase leading-[0.95] tracking-tight animate-rise [animation-delay:160ms]",
              slide.title.length > 40 ? "text-[1.75rem] sm:text-5xl lg:text-[3.4rem]" : "text-4xl sm:text-6xl lg:text-7xl",
            )}
          >
            {slide.title}
          </h1>
          {slide.text ? (
            <p className="mt-4 max-w-md text-sm leading-6 text-white/85 animate-rise [animation-delay:240ms] sm:text-base">{slide.text}</p>
          ) : null}
          <div className="mt-6 flex flex-wrap items-center gap-3 animate-rise [animation-delay:320ms]">
            {slide.cta ? (
              <Link
                href={slide.cta.href}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-foreground ring-1 ring-white/35 hover:bg-accent/90"
              >
                {slide.cta.label}
              </Link>
            ) : null}
            {slide.secondary ? (
              <Link
                href={slide.secondary.href}
                className="inline-flex h-11 items-center rounded-full border border-white/50 px-5 text-sm font-medium uppercase tracking-wider text-white hover:bg-white/10"
              >
                {slide.secondary.label}
              </Link>
            ) : null}
          </div>
        </div>

        {/* Waiting cards */}
        {total > 1 ? (
          <ul className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:max-w-[52%] lg:overflow-visible lg:px-0">
            {queue.map((index, position) => {
              const s = slides[index];
              return (
                <li
                  key={s.id}
                  className={cn(
                    "shrink-0 transition-[opacity,transform] duration-500",
                    opening?.index === index ? "opacity-0" : "opacity-100",
                    opening && opening.index !== index && "lg:-translate-x-6",
                    position > 3 && "lg:hidden",
                  )}
                >
                  <button
                    ref={(el) => {
                      if (el) cardRefs.current.set(index, el);
                      else cardRefs.current.delete(index);
                    }}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`Show: ${s.cardTitle}`}
                    className="group relative block h-28 w-40 overflow-hidden rounded-[14px] text-left shadow-xl ring-1 ring-white/15 transition-transform duration-300 hover:-translate-y-1.5 focus-visible:outline-white sm:h-44 sm:w-60 lg:h-56 lg:w-56"
                  >
                    {s.cardImage ? (
                      <span className="absolute inset-0" style={{ background: s.cardImage.background }}>
                        <Image
                          src={s.cardImage.src}
                          alt=""
                          fill
                          sizes="260px"
                          style={{ objectFit: s.cardImage.fit, objectPosition: s.cardImage.position ?? "center" }}
                        />
                      </span>
                    ) : (
                      <SlideVisual slide={s} />
                    )}
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 p-3.5">
                      <span aria-hidden="true" className="mb-2 block h-0.5 w-5 bg-white/80" />
                      <span className="hidden text-[11px] leading-tight text-white/80 sm:block">{s.eyebrow}</span>
                      <span className="mt-1 block font-display text-sm font-semibold uppercase leading-tight sm:text-lg">{s.cardTitle}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      {/* Controls */}
      {total > 1 ? (
        <div className="mx-auto mb-5 flex w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:absolute lg:inset-x-0 lg:bottom-8 lg:mb-0 lg:justify-end">
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            aria-label="Previous"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 hover:bg-white/10"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            aria-label="Next"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 hover:bg-white/10"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          {reduceMotion ? null : (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            aria-pressed={paused}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 hover:bg-white/10"
          >
            {paused ? (
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z" fill="currentColor" /></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" /></svg>
            )}
          </button>
          )}

          {/* Timer line. When it fills, the next card opens. */}
          <div className="relative mx-2 h-0.5 flex-1 overflow-hidden rounded bg-white/25 lg:max-w-sm" aria-hidden="true">
            <div
              key={`${active}-${reduceMotion}`}
              className="absolute inset-y-0 left-0 w-full origin-left bg-white animate-[grow-x_linear_forwards]"
              style={{
                animationDuration: `${INTERVAL_MS}ms`,
                animationPlayState: running ? "running" : "paused",
              }}
              onAnimationEnd={() => goTo(active + 1)}
            />
          </div>

          <p className="w-14 text-right font-display text-3xl sm:text-4xl font-semibold tabular-nums" aria-live="polite">
            <span className="sr-only">Slide </span>
            {number}
            <span className="sr-only"> of {total}</span>
          </p>
        </div>
      ) : null}
    </section>
  );
}

function SlideVisual({ slide, priority, large, zoom }: { slide: ShowcaseSlide; priority?: boolean; large?: boolean; zoom?: boolean }) {
  if (slide.image) {
    if (large) {
      // Full-screen photo filling the whole slide, edge to edge, with a light
      // wash of the slide's own brand colour over the brighter corner so the
      // photo reads as part of Kelex's palette rather than a plain stock shot.
      return (
        <div className="absolute inset-0">
          <Image
            src={slide.image.src}
            alt=""
            fill
            priority={priority}
            sizes="100vw"
            className={cn("object-cover object-center", zoom && "animate-[slow-zoom_14s_ease-out_forwards]")}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 mix-blend-color-burn"
            style={{ background: `linear-gradient(200deg, ${slide.color}55 0%, transparent 42%)` }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: `linear-gradient(200deg, ${slide.color}30 0%, transparent 38%)` }}
          />
        </div>
      );
    }
    return <Image src={slide.image.src} alt="" fill sizes="260px" className="object-cover" />;
  }
  // No photo set for this slide yet: a calm brand-coloured panel with a symbol
  return (
    <div className="absolute inset-0" style={{ background: `radial-gradient(120% 90% at 75% 30%, ${slide.color}, var(--surface-0) 85%)` }}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={cn("absolute text-white/15", large ? "right-[6%] top-1/2 h-[55%] w-[55%] -translate-y-1/2" : "right-2 top-3 h-20 w-20")}
      >
        <path d={ICONS[slide.icon]} stroke="currentColor" strokeWidth={large ? 0.6 : 1} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
