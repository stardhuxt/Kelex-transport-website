import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  accent: "bg-accent text-accent-foreground hover:bg-accent/90",
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  light: "border border-white/60 text-white hover:bg-white/10",
  outline: "border border-border text-foreground hover:bg-muted",
} as const;

const SIZES = {
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
} as const;

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
};

/** A pill-shaped button that is also a link, used for every call to action on the site. */
export function ButtonLink({ variant = "primary", size = "md", className, ...props }: ButtonLinkProps) {
  return (
    <Link
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
    />
  );
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
};

/** Same look as ButtonLink, for actions that submit a form instead of navigating. */
export function Button({ variant = "primary", size = "md", className, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:opacity-60",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
    />
  );
}
