import type { Metadata } from "next";

import { PageShell } from "@/components/layout/page-shell";
import { BuilderPage, builderMetadata, publishedDocument } from "@/components/page-builder/builder-page";
import { CaptionedRow } from "@/components/sections/captioned-row";
import { ContactCta } from "@/components/sections/contact-cta";
import { Container } from "@/components/ui/container";
import { GoBack } from "@/components/ui/go-back";
import { getPage } from "@/lib/shopify";
import { normalizeCaptionedImage } from "@/lib/shopify/entities";
import { metafieldMetaobjects, metafieldRichText, toMetafieldMap } from "@/lib/shopify/transforms";

const METADATA: Metadata = {
  title: "Our Story",
  description:
    "Studio Bizar began with a container of teak and the makers who could still do better. Two decades on, the same relationships run the workshop.",
  alternates: { canonical: "/our-story" },
};

/** Shopify's SEO fields once the page builder version is live — see `builderMetadata`. */
export async function generateMetadata(): Promise<Metadata> {
  return builderMetadata(await getPage("our-story").catch(() => null), METADATA);
}

export default async function OurStoryPage() {
  const page = await getPage("our-story").catch(() => null);

  // MVP-2: the page builder version, once one is published. Until then — and if
  // it is ever unreadable — the layout below, unchanged.
  const doc = publishedDocument(page);
  if (doc && page) return <BuilderPage doc={doc} title={page.title} />;

  const metafields = toMetafieldMap(page?.metafields);

  const blockOne = metafieldRichText(metafields, "story_block_1");
  const blockTwo = metafieldRichText(metafields, "story_block_2");
  const features = metafieldMetaobjects(metafields, "feature_images").map(normalizeCaptionedImage);
  const gallery = metafieldMetaobjects(metafields, "gallery").map(normalizeCaptionedImage);

  return (
    <PageShell surface="blue">
      <Container className="pt-12 pb-section">
        <h1 className="text-h1">{page?.title ?? "Our Story"}</h1>

        {blockOne && (
          <div className="sb-prose mt-10 max-w-[35.5625rem]" dangerouslySetInnerHTML={{ __html: blockOne }} />
        )}
      </Container>

      {features.length > 0 && <CaptionedRow images={features} />}

      {blockTwo && (
        <Container className="pb-section">
          <h2 className="text-h2">Our Story</h2>
          <div className="sb-prose mt-6 max-w-[35.5625rem]" dangerouslySetInnerHTML={{ __html: blockTwo }} />
        </Container>
      )}

      {gallery.length > 0 && <CaptionedRow images={gallery.slice(3, 6)} />}

      <ContactCta />

      <Container className="pb-section">
        <GoBack fallbackHref="/" />
      </Container>
    </PageShell>
  );
}
