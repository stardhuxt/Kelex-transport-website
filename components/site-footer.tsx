"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { BRAND } from "@/lib/brand";
import { Logo } from "@/components/navigation/logo";

// The year the site was built is used for the server render; the browser
// then shows the real current year. (useSyncExternalStore is React's way to
// read a browser-only value without a mismatch between the two.)
const BUILD_YEAR = 2026;
const noSubscribe = () => () => {};

function useCurrentYear() {
  return useSyncExternalStore(
    noSubscribe,
    () => new Date().getFullYear(),
    () => BUILD_YEAR,
  );
}

export function SiteFooter({
  phones = [],
  emails = [],
}: {
  phones?: string[];
  emails?: string[];
}) {
  const year = useCurrentYear();
  const pathname = usePathname();
  // The admin area has its own sign-out bar and no use for the public
  // marketing footer (or its own "Admin" link back to itself).
  if (pathname === "/login" || pathname?.startsWith("/admin")) return null;
  return (
    <footer className="border-t border-white/10 bg-surface-0 text-[#e7eef4] no-print">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1.4fr_1fr_1fr] sm:px-6">
        <div className="space-y-3">
          <Logo tone="light" />
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#c3d2dd]">Ghana · Togo · Benin · Nigeria</p>
          <p className="max-w-sm text-sm text-[#c3d2dd]">{BRAND.tagline}</p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold text-white">Contact</p>
          <p>{BRAND.headOffice}</p>
          {phones.map((phone) => (
            <p key={phone}>
              <a href={`tel:${phone.replace(/\s+/g, "")}`} className="hover:underline">
                {phone}
              </a>
            </p>
          ))}
          {emails.map((email) => (
            <p key={email}>
              <a href={`mailto:${email}`} className="hover:underline">
                {email}
              </a>
            </p>
          ))}
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold text-white">Information</p>
          <ul className="space-y-1">
            <li><Link href="/#why-us" className="hover:underline">Why us</Link></li>
            <li><Link href="/#route" className="hover:underline">Routes and locations</Link></li>
            <li><Link href="/#gallery" className="hover:underline">Gallery</Link></li>
            <li><Link href="/#contact" className="hover:underline">Contact</Link></li>
            <li>
              <a href="https://facebook.com/kelextransport" target="_blank" rel="noopener noreferrer" className="hover:underline">
                Facebook: kelextransport
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-[#c3d2dd] sm:px-6">
          <p>
            © {year} {BRAND.name}. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-2">
            Website by
            <Image
              src="/brand/credit-cre8tos.png"
              alt="Cre8tos Studio"
              width={308}
              height={124}
              className="h-6 w-auto rounded bg-white px-1"
            />
          </p>
          {/* Small way in for staff. Signed-out visitors are asked to log in first. */}
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 font-medium text-[#e7eef4] hover:bg-white/10"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 10V7a6 6 0 0112 0v3M5 10h14v11H5z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
