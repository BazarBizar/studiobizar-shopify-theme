import { ButtonLink, type ButtonVariant } from "@/components/ui/button";
import { SectionHeader } from "@/components/sections/landing/shared";
import { cn } from "@/lib/utils/cn";

/**
 * A row's heading. Figma puts the 24px heading 25px above the row and the
 * `view all` button *under* it (see `RowMore`), never beside the heading.
 */
export function RowHeading({
  title,
  intro,
  align,
  className,
}: {
  title?: string;
  /** The builder's Intro — a few lines under the heading. */
  intro?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return <SectionHeader title={title} intro={intro} align={align} className={className} />;
}

/** The row's `view all` button: left on the gutter, 40px below the row (Figma: 249×31 at +40). */
export function RowMore({
  href,
  label = "view all",
  variant = "outline",
  className,
}: {
  href?: string;
  /** The button's text — "view all" unless the builder's "Show more button" says otherwise. */
  label?: string;
  /** The button's look — the builder's "Show more button style"; absent: the design's outlined button. */
  variant?: ButtonVariant;
  className?: string;
}) {
  if (!href) return null;
  return (
    <div className={cn("mt-10", className)}>
      <ButtonLink href={href} variant={variant}>{label}</ButtonLink>
    </div>
  );
}
