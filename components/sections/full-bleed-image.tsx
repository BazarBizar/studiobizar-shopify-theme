import Image from "next/image";

import { isCropped, photoFrameStyle } from "@/lib/page-builder/image-crop";
import { cdnImage } from "@/lib/shopify/transforms";
import { cn } from "@/lib/utils/cn";
import type { ShopifyImage } from "@/lib/shopify/types";

/**
 * The landing page's story image. Figma insets it by the 20px page gutter on both sides
 * (1688 × 1001 on the 1728 canvas), so it lines up with the headings below it.
 */
export function FullBleedImage({ image, alt }: { image: ShopifyImage; alt?: string }) {
  return (
    <div
      className={cn("relative mx-auto w-[calc(100%-2.5rem)] overflow-hidden", !isCropped(image) && "aspect-[16/10] lg:aspect-[1688/1001]")}
      // A cropped photo keeps the crop's shape, on every screen.
      style={photoFrameStyle(image, isCropped(image))}
    >
      <Image
        src={cdnImage(image.url)}
        alt={alt ?? image.altText ?? ""}
        fill
        className="object-cover"
        sizes="100vw"
      />
    </div>
  );
}
