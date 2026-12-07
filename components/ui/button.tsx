import Link from "next/link";

import { cn } from "@/lib/utils/cn";

/**
 * The one call-to-action control, in three weights.
 *
 * `solid` is the "SB - Button" component of the Figma file — **249 × 31, no fill,
 * a 1px border and a 14px / 700 / uppercase label in the surface's text colour**
 * (earth on a dark ground, dark wood on an earth one — `border-foreground`
 * follows the surface). Every button in the 14 designs is this one control.
 *
 * `outline` is the taller bordered control used where a form is being
 * submitted (`enquire`, `Send inquiry`) — 48px, so it pairs with an input.
 *
 * `text` is the inline underlined link (`learn more`, `go back`).
 *
 * `data-sb-button` marks every one with its variant, so a section's design (Buttons
 * typography and look — `lib/page-builder/design.ts`) can reach it, and give a
 * `text` link its colours only.
 */

export type ButtonVariant = "solid" | "outline" | "filled" | "text";

// 214 × 28 on the 393px frames (MOB PDFs: rect 21→235, 864→892), 249 × 31 on the desktop ones (Figma API, not the PDFs).
const base =
  "h-7 min-w-[13.375rem] sm:h-[1.9375rem] sm:min-w-[15.5625rem] text-button uppercase inline-flex items-center justify-center transition-colors duration-(--sb-duration-base) ease-out-soft";

const VARIANTS: Record<ButtonVariant, string> = {
  // 249 × 31, outlined; min-width so a longer label still fits.
  solid: cn(
    base,
    " gap-2 border border-foreground px-6 ",
    "hover:bg-foreground hover:text-background",
    "disabled:cursor-not-allowed disabled:opacity-40",
  ),
  outline: cn(
    base,
    " gap-2 border border-foreground px-6",
    "hover:bg-foreground hover:text-background",
    "disabled:cursor-not-allowed disabled:opacity-40",
  ),
  // The same frame with the text colour poured in — the page builder's "Filled".
  filled: cn(
    base,
    " gap-2 border border-foreground bg-foreground px-6 text-background",
    "hover:bg-transparent hover:text-foreground",
    "disabled:cursor-not-allowed disabled:opacity-40",
  ),
  text: cn(
    base,
    "sb-underline gap-2",
    "disabled:cursor-not-allowed disabled:opacity-40",
  ),
};

type Common = {
  variant?: ButtonVariant;
  className?: string;
  children: React.ReactNode;
};

export function Button({
  variant = "solid",
  className,
  children,
  ...props
}: Common & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button data-sb-button={variant} className={cn(VARIANTS[variant], className)} {...props}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "solid",
  className,
  children,
  href,
  external,
  reload,
  ...props
}: Common & {
  href: string;
  /** Renders a plain anchor with the right rel, for an off-site destination. */
  external?: boolean;
  /**
   * A full page load in this tab, not a client navigation — for a route that sends the
   * visitor elsewhere (customer sign-in goes to Shopify). A client navigation would
   * fetch that redirect, which the storefront's `connect-src 'self'` refuses.
   */
  reload?: boolean;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const classes = cn(VARIANTS[variant], className);

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-sb-button={variant}
        className={classes}
        {...props}
      >
        {children}
      </a>
    );
  }

  if (reload) {
    return (
      <a href={href} data-sb-button={variant} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} data-sb-button={variant} className={classes} {...props}>
      {children}
    </Link>
  );
}
