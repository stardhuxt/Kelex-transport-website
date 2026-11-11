"use client";

import { useEffect, useRef } from "react";

/**
 * Replaces the system cursor with a glowing brand arrow on devices that have a real mouse.
 * Touch screens are untouched: we check for a fine pointer before turning any of this on.
 */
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
      x = e.clientX;
      y = e.clientY;
      html.classList.add("cursor-visible");
      if (!raf) raf = requestAnimationFrame(applyTransform);
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest("a, button, [role='button'], input[type='submit'], input[type='button'], summary, [data-cursor-hover]");
      html.classList.toggle("cursor-hover", Boolean(interactive));
    };

    const onLeave = () => html.classList.remove("cursor-visible");
    const onDown = () => html.classList.add("cursor-down");
    const onUp = () => html.classList.remove("cursor-down");

    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = Boolean(target?.closest("input:not([type='checkbox'], [type='radio'], [type='range']), textarea, [contenteditable='true']"));
      html.classList.toggle("cursor-typing", typing);
    };
    const onFocusOut = () => html.classList.remove("cursor-typing");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("focusin", onFocusIn);
    window.addEventListener("focusout", onFocusOut);

    return () => {
      html.classList.remove("custom-cursor", "cursor-visible", "cursor-hover", "cursor-down", "cursor-typing");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("focusout", onFocusOut);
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
