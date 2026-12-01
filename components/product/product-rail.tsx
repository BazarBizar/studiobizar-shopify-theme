import { ButtonLink } from "@/components/ui/button";

import { ProductCard } from "@/components/product/product-card";
import { Carousel } from "@/components/ui/carousel";
import { Container } from "@/components/ui/container";
import type { CarouselView } from "@/lib/page-builder/carousel-view";
import type { ProductCard as ProductCardType } from "@/lib/shopify/types";

/**
 * "The Collection" and "Discover More" — a heading, a 4-up carousel (with
 * arrows, per the design, rather than a static grid), and a `view all` link.
 *
 * The `view all` button sits under the row, left-aligned on the gutter, 40px below
 * the card text — Figma's "New In" / "Monthly Selection" (button at y550 of a 581px
 * group). `viewAllPlacement` is still accepted because saved pages carry it, but
 * "heading" (the old beside-the-heading layout, which does not exist in the design)
 * now draws the same as "below".
 */
export function ProductRail({
  title,
  products,
  viewAllHref,
  viewAllLabel = "view all",
  view,
}: {
  title: string;
  products: ProductCardType[];
  viewAllHref?: string;
  viewAllLabel?: string;
  /** Kept for saved pages; both values draw the Figma layout (see above). */
  viewAllPlacement?: "below" | "heading";
  /** The builder's carousel settings; absent: the row as designed. */
  view?: CarouselView;
}) {
  if (products.length === 0) return null;

  return (
    <Container className="pb-section">
      <h2 className="text-h2 mb-[25px]">{title}</h2>

      <Carousel ariaLabel={title} perView={view?.perView} step={view?.step}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </Carousel>

      {viewAllHref && (
        <div className="mt-10">
          <ButtonLink href={viewAllHref}>
            {viewAllLabel}
          </ButtonLink>
        </div>
      )}
    </Container>
  );
}
