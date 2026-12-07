import { RowHeading } from "@/components/sections/row-heading";
import { ButtonLink, type ButtonVariant } from "@/components/ui/button";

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
 * group).
 */
export function ProductRail({
  title,
  intro,
  align,
  products,
  viewAllHref,
  viewAllLabel = "view all",
  viewAllVariant = "outline",
  view,
}: {
  title: string;
  intro?: string;
  align?: "left" | "center";
  products: ProductCardType[];
  viewAllHref?: string;
  viewAllLabel?: string;
  viewAllVariant?: ButtonVariant;
  /** The builder's carousel settings; absent: the row as designed. */
  view?: CarouselView;
}) {
  if (products.length === 0) return null;

  return (
    <Container className="pb-section">
      <RowHeading title={title} intro={intro} align={align} />

      <Carousel ariaLabel={title} perView={view?.perView} step={view?.step}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </Carousel>

      {viewAllHref && (
        <div className="mt-10">
          <ButtonLink href={viewAllHref} variant={viewAllVariant}>
            {viewAllLabel}
          </ButtonLink>
        </div>
      )}
    </Container>
  );
}
