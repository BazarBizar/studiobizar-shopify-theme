import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/**
 * A row's heading. Figma puts the 24px heading 25px above the row and the
 * `view all` button *under* it (see `RowMore`), never beside the heading.
 */
export function RowHeading({ title, className }: { title: string; className?: string }) {
  return <h2 className={cn("text-h2 mb-[25px]", className)}>{title}</h2>;
}

/** The row's `view all` button: left on the gutter, 40px below the row (Figma: 249×31 at +40). */
export function RowMore({
  href,
  label = "view all",
  className,
}: {
  href?: string;
  /** The button's text — "view all" unless the builder's "Show more button" says otherwise. */
  label?: string;
  className?: string;
}) {
  if (!href) return null;
  return (
    <div className={cn("mt-10", className)}>
      <ButtonLink href={href}>{label}</ButtonLink>
    </div>
  );
}
