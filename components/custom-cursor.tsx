"use client";

import { useEffect, useRef } from "react";

/**
 * Replaces the system cursor with a glowing brand arrow on devices that have a real mouse.
 * Touch screens are untouched: we check for a fine pointer before turning any of this on.
 *
 * The system cursor is only hidden while the glowing arrow is actually on screen, so there
 * is never a moment with no pointer at all: before the mouse first moves, when it leaves the
 * page or goes over the map, the normal cursor shows. Over a text box the normal typing
 * cursor shows instead of the arrow, so it's clear where text will go.
 */
const TEXT_FIELD =
  "input:not([type='checkbox'], [type='radio'], [type='range'], [type='submit'], [type='button'], [type='file'], [type='color']), textarea, select, [contenteditable='true']";
const INTERACTIVE = "a, button, label, [role='button'], input[type='submit'], input[type='button'], summary, [data-cursor-hover]";

export function CustomCursor() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canHover = window.matchMedia("(pointer: fine) and (hover: hover)").matches;
    if (!canHover) return;

    const html = document.documentElement;
    html.classList.add("custom-cursor");

    let x = 0;
    let y = 0;
    let raf = 0;
    const layer = layerRef.current;

    const applyTransform = () => {
      if (layer) layer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(applyTransform);
      const target = e.target instanceof Element ? e.target : null;
      html.classList.toggle("cursor-native", Boolean(target?.closest(TEXT_FIELD)));
      html.classList.toggle("cursor-hover", Boolean(target?.closest(INTERACTIVE)));
      html.classList.add("cursor-visible");
    };

    // Leaving the page, or moving onto the embedded map (which draws its own cursor).
    const onOut = (e: MouseEvent) => {
      const next = e.relatedTarget;
      if (!next || (next instanceof Element && next.tagName === "IFRAME")) html.classList.remove("cursor-visible");
    };
    const onBlur = () => html.classList.remove("cursor-visible");
    const onDown = () => html.classList.add("cursor-down");
    const onUp = () => html.classList.remove("cursor-down");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseout", onOut);
    window.addEventListener("blur", onBlur);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    return () => {
      html.classList.remove("custom-cursor", "cursor-visible", "cursor-hover", "cursor-down", "cursor-native");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onOut);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={layerRef} className="cursor-layer" aria-hidden="true">
      <svg className="cursor-arrow" width="50" height="65" viewBox="0 0 50 65" fill="none">
        <defs>
          <linearGradient id="kelex-cursor-glow" x1="0" y1="0" x2="50" y2="65" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#eeb400" />
            <stop offset="35%" stopColor="#c2143a" />
            <stop offset="65%" stopColor="#2e9e4f" />
            <stop offset="100%" stopColor="#1e88c7" />
            <animateTransform
              attributeName="gradientTransform"
              type="rotate"
              from="0 25 32"
              to="360 25 32"
              dur="6s"
              repeatCount="indefinite"
            />
          </linearGradient>
        </defs>
        <path d="M4 3l38 24-16 3-7 15L4 3z" fill="#0e2c45" stroke="url(#kelex-cursor-glow)" strokeWidth="3.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
