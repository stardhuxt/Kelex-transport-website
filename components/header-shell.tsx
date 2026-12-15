"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/navigation/logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/#departures", label: "Departures" },
  { href: "/#route", label: "Our Route" },
  { href: "/#why-us", label: "Why Choose Us" },
  { href: "/#gallery", label: "Gallery" },
  { href: "/#contact", label: "Contact" },
];

export function HeaderShell() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  // The admin area and the login page have their own nav/sign-out bar, which
  // this fixed, always-on-top header would otherwise cover (it's `fixed`, so
  // it overlaps whatever renders first in the page below it).
  if (pathname === "/login" || pathname?.startsWith("/admin")) return null;

  // Off the homepage the header is always the solid bar; on the homepage it
  // starts transparent over the slideshow and solidifies once you scroll.
  // Both states are dark (Kelex doesn't want a light header), the "solid"
  // state just adds a navy fill and blur behind the same white text.
  const solid = !isHome || scrolled;

  return (
    <>
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300 no-print",
        solid ? "bg-surface-1/90 shadow-sm backdrop-blur-sm" : "bg-transparent",
      )}
    >
      <div className={cn("mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6", solid ? "h-16" : "h-20")}>
        <Logo tone="light" />

        <nav className="hidden items-center gap-6 text-sm font-medium text-white md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="hover:opacity-75">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href="tel:+233246907866"
            className="rounded-full bg-[#eeb400] px-4 py-2 text-sm font-semibold text-[#1a1200] shadow-sm hover:brightness-95"
          >
            Book a seat
          </a>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          className="flex h-10 w-10 items-center justify-center rounded-full text-white md:hidden"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

    </header>
      {/* Mobile side drawer. It sits outside <header> on purpose: the header's
          blur effect would otherwise squeeze this fixed panel down to the
          header's own height, leaving the links floating over the page. */}
      <div
        className={cn(
          "fixed inset-0 z-[60] md:hidden",
          drawerOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!drawerOpen}
        data-testid="mobile-menu"
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className={cn("absolute inset-0 bg-black/60 transition-opacity", drawerOpen ? "opacity-100" : "opacity-0")}
        />
        <div
          className={cn(
            "absolute right-0 top-0 h-full w-72 max-w-[85vw] overflow-y-auto border-l border-white/10 bg-surface-1 p-6 shadow-2xl transition-transform duration-300",
            drawerOpen ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="mb-8 flex items-center justify-between">
            <Logo tone="light" />
            <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close menu" tabIndex={drawerOpen ? 0 : -1} className="flex h-9 w-9 items-center justify-center rounded-full text-white">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <nav className="flex flex-col gap-1 text-base font-medium text-white">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                tabIndex={drawerOpen ? 0 : -1}
                className="rounded-xl px-3 py-3 hover:bg-white/10"
              >
                {item.label}
              </Link>
            ))}
            <a
              href="tel:+233246907866"
              tabIndex={drawerOpen ? 0 : -1}
              className="mt-4 inline-flex justify-center rounded-full bg-[#eeb400] px-4 py-2.5 font-semibold text-[#1a1200]"
            >
              Book a seat
            </a>
          </nav>
        </div>
      </div>
    </>
  );
}
