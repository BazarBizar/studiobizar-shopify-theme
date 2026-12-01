"use client";

import { Check, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { cdnImage } from "@/lib/shopify/transforms";
import type { ProductCard as ProductCardType } from "@/lib/shopify/types";
import { cn } from "@/lib/utils/cn";
import { useInquiryCart } from "@/store/inquiry-cart";

const ASPECT = {
  card: "aspect-square",
  /** The double-width cell in the Collections Detail mosaic — 1:1 doubled. */
  wide: "aspect-[2/1]",
} as const;

/**
 * A square media crop with a tag badge inset top-left — the first of the
 * product's real Shopify tags, e.g. "New" or "Sale" — then a bold title and
 * collection label with a `+` quick-add trailing it. No price and no
 * availability — by design.
 *
 * The second product photo crossfades in on hover, replicating
 * https://mfisher.com/collection/containers (linked from the Figma
 * annotation) — a `.hover` layer stacked over the primary image at
 * `opacity:0`, raised to `1` on hover.
 *
 * The `+` adds the product's first variant straight from the grid, with no
 * trip to the product page — there's no size/colour picker at this density,
 * so it only ever adds one of whatever that default variant is.
 *
 * `compact` is the Shop's S density: image only, no title, label or `+`.
 *
 * PREFETCHED ON INTENT, not on sight. A grid puts dozens of cards on screen and infinite
 * scroll keeps adding more; prefetching every one as it scrolls past was a request per
 * card, almost none of them ever opened. The product page is fetched the moment the
 * pointer rests on a card, it takes focus, or a finger touches it — a few hundred
 * milliseconds before the click, which is enough for the page to open at once.
 */
export function ProductCard({
  product,
  priority = false,
  aspect = "card",
  compact = false,
}: {
  product: ProductCardType;
  priority?: boolean;
  aspect?: keyof typeof ASPECT;
  compact?: boolean;
}) {
  const [added, setAdded] = useState(false);
  const add = useInquiryCart((state) => state.add);
  const router = useRouter();
  const tag = product.tags[0];
  const href = `/shop/${product.handle}`;
  const intent = {
    prefetch: false,
    onPointerEnter: () => router.prefetch(href),
    onFocus: () => router.prefetch(href),
    onTouchStart: () => router.prefetch(href),
  } as const;

  function quickAdd() {
    if (!product.defaultVariantId) return;
    add({
      variantId: product.defaultVariantId,
      productHandle: product.handle,
      sku: null,
      title: product.title,
      variantTitle: product.defaultVariantTitle,
      image: product.image?.url ?? null,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  return (
    <article>
      <Link
        href={href}
        {...intent}
        aria-label={compact ? product.title : undefined}
        className="group block"
      >
        <div className={cn("relative overflow-hidden bg-foreground/5", ASPECT[aspect])}>
          {product.image ? (
            <Image
              src={cdnImage(product.image.url)}
              alt={product.image.altText ?? product.title}
              fill
              priority={priority}
              className="object-cover"
            />
          ) : null}

          {product.hoverImage && (
            <Image
              src={cdnImage(product.hoverImage.url)}
              alt=""
              fill
              aria-hidden
              className="object-cover opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
            />
          )}

          {tag && (
            <span className="absolute top-[0.875rem] left-[0.875rem] text-[0.75rem] leading-none font-semibold uppercase">
              {tag}
            </span>
          )}
        </div>
      </Link>

      {!compact && (
        <div className="mt-[15px] flex items-start justify-between gap-3">
          <Link href={href} {...intent} className="min-w-0">
            <h3 className="text-secondary line-clamp-2 font-medium">{product.title}</h3>
            {product.collectionLabel && (
              <p className="text-tertiary mt-0.5 truncate text-muted">{product.collectionLabel}</p>
            )}
          </Link>

          {product.defaultVariantId && (
            <button
              type="button"
              onClick={quickAdd}
              aria-label={added ? "Added to your inquiry" : `Add ${product.title} to your inquiry`}
              title={added ? "Added to your inquiry" : "Add to inquiry"}
              className="flex size-[27px] shrink-0 items-center justify-center border border-foreground/20 transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            >
              {added ? (
                <Check className="size-4" strokeWidth={1.5} aria-hidden />
              ) : (
                <Plus className="size-4" strokeWidth={1.5} aria-hidden />
              )}
            </button>
          )}
        </div>
      )}
    </article>
  );
}
