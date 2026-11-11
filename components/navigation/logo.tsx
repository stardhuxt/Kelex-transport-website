import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * The emblem sits inside a white circle on the dark header/footer so it reads
 * cleanly over photos. `tone="light"` is for use on the dark footer.
 */
export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${BRAND.name} home`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white p-1.5 shadow-sm">
        <Image src={BRAND.logoSrc} alt={BRAND.logoAlt} width={32} height={32} className="h-full w-full object-contain" priority />
      </span>
      <span className={cn("font-display text-sm font-semibold uppercase leading-tight tracking-wide", tone === "light" ? "text-white" : "text-current")}>
        {BRAND.shortName}
        <span className="block text-[0.6rem] font-normal tracking-widest opacity-75">TRANSPORT LTD</span>
      </span>
    </Link>
  );
}
