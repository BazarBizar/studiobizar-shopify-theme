import { carouselMaxField, carouselViewFields, showMoreLinkField } from "./carousel";
import { introFields } from "./text-fields";
import { buttonStyleField } from "./button-fields";
import { defineSection, OWN_GROUND } from "./define-section";
import {
  block,
  blocks,
  collection,
  collections,
  image,
  imageList,
  link,
  number,
  products,
  richText,
  select,
  text,
  textarea,
  toggle,
  url,
  video,
} from "./fields";
import { cardFields, collectionTextFields } from "./template-look";

/**
 * For a list section that, on the page it came from, sits in the same band as the
 * page heading — the FAQ, Our Locations, Our Designers, Gallery. Has an effect only
 * directly after a Page heading section; anywhere else the section is its own band.
 */
const PLACEMENT_FIELD = select(
  "placement",
  "Placement",
  [
    { value: "band", label: "Its own section" },
    { value: "heading", label: "Joined to the Page heading above" },
  ],
  {
    group: "layout",
    help: "Joined shows it right under the page heading as one block, with the heading’s background — as on the FAQ page.",
  },
);

/** Panel screens that hold what the data-driven sections show. */
const SOURCES = {
  services: { label: "Services", href: "/admin/service" },
  faq: { label: "FAQ", href: "/admin/faq_item" },
  locations: { label: "Locations, under Site-wide", href: "/admin/site-wide?tab=location" },
  channels: { label: "Contact channels, under Site-wide", href: "/admin/site-wide?tab=contact_channel" },
  siteSettings: { label: "Site settings, under Site-wide", href: "/admin/site-wide" },
  designers: { label: "Designers", href: "/admin/designer" },
  projects: { label: "Projects", href: "/admin/project" },
  collections: { label: "Collections", href: "/admin/collections" },
} as const;

/** The three weights `components/ui/button.tsx` defines, and no others. */
/**
 * The sections an operator can put on a builder page — each one a band that
 * already exists on the storefront, with the settings its component already
 * takes. Nothing here is a new design; the renderer for each lives in
 * `components/page-builder/renderers.tsx`, keyed by the same `type`.
 *
 * ADDING ONE: declare it here, add it to `SECTIONS` in `registry.ts`, and give it
 * a renderer. The renderer map is typed against the registry, so forgetting the
 * third step is a build error rather than a band that silently never draws.
 *
 * `type` values are snake_case and match the Liquid section names where one
 * exists (`media_text` ↔ `sb-media-text`), so a theme renderer can switch on them
 * unchanged.
 */

export const pageHeading = defineSection({
  type: "page_heading",
  label: "Page heading",
  description: "The page's main heading, with an optional intro. Can be hidden from view (screen readers still read it) when a photo at the top says it all.",
  category: "Intro",
  fields: [
    text("title", "Heading", { help: "Leave empty to use the page title." }),
    richText("intro", "Intro", { when: { field: "style", is: ["standard", "lead"] } }),
    textarea("summary", "Summary", {
      max: 600,
      when: { field: "style", is: ["summary"] },
      help: "One short paragraph under the heading.",
    }),
    select(
      "style",
      "Style",
      [
        { value: "standard", label: "Heading and intro" },
        { value: "summary", label: "Heading and summary" },
        { value: "lead", label: "Heading and large intro" },
        { value: "hidden", label: "Hidden heading (screen readers only)" },
      ],
      { group: "layout" },
    ),
    select(
      "introSpacing",
      "Space under heading",
      [
        { value: "standard", label: "Standard" },
        { value: "compact", label: "Compact" },
      ],
      { group: "advanced", when: { field: "style", is: ["standard"] } },
    ),
  ],
  universal: ["surface", "rhythm"],
  summaryKey: "title",
  heading: true,
});

const SLIDE_LINK = { help: "Optional — the whole slide opens this page." } as const;

/**
 * Photo slideshow: the heights it can have. "As designed" is its own shape: tall on phones, wide on
 * screens. An exact height in px is the editor's "Or set an exact height" (design.minHeight).
 */
const HERO_HEIGHTS = [
  { value: "designed", label: "As designed" },
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
  { value: "screen", label: "Full screen" },
] as const;

/**
 * Saved before slides could be videos: a plain list of photos. Each becomes a Photo slide,
 * with an id from its place, so the same save always reads the same way.
 */
function heroSlidesFromPhotos(settings: Record<string, unknown>): Record<string, unknown> {
  const slides = settings.slides;
  if (!Array.isArray(slides) || !slides.some((item) => item && typeof item === "object" && !("type" in item))) return settings;
  return {
    ...settings,
    slides: slides.map((item, index) =>
      item && typeof item === "object" && "type" in item
        ? item
        : { id: `b_heroslide${index}`, type: "photo", settings: { image: (item as { image?: unknown } | null)?.image ?? null, mobileImage: null, href: "" } },
    ),
  };
}

export const hero = defineSection({
  type: "hero",
  label: "Photo slideshow",
  description: "Full-width photos and videos, no text, at the top of a page. One is a still; several play in turn. For text and buttons on them, use Hero slider.",
  category: "Intro",
  fields: [
    // No captions: the slideshow shows photos and videos only. Each photo's description
    // (alt text) says what it shows.
    blocks("slides", "Slides", {
      max: 8,
      required: true,
      defaults: ["photo", "photo"],
      help: "Photos and videos, in this order. Fill in each photo's Image description — this section shows no text.",
      blocks: [
        block(
          "photo",
          "Photo",
          [
            image("image", "Photo", { required: true }),
            image("mobileImage", "Photo on phones", { help: "Optional — a taller crop for narrow screens. Empty uses the photo above." }),
            url("href", "Link", SLIDE_LINK),
          ],
          { description: "A photograph, edge to edge." },
        ),
        block(
          "video",
          "Video",
          [
            video("video", "Video", {
              files: true,
              required: true,
              help: "Upload it under Media first. It plays muted, by itself, in a loop.",
            }),
            image("poster", "Photo while it loads", {
              help: "Shown until the video plays — and instead of it to visitors who ask their device for less motion.",
            }),
            url("href", "Link", SLIDE_LINK),
          ],
          { description: "A video from Media, YouTube or Vimeo, playing silently like a moving photo." },
        ),
      ],
    }),

    // Size
    // One control per device in the editor, with "Or set an exact height in px" (the design's
    // minHeight) — as on the Hero slider.
    select("height", "Height", HERO_HEIGHTS, { default: "designed", group: "layout" }),
    select("heightMobile", "Height on phones", [{ value: "same", label: "Same as desktop" }, ...HERO_HEIGHTS], {
      default: "same",
      group: "layout",
    }),
    select(
      "fit",
      "Photos and videos",
      [
        { value: "cover", label: "Fill the space" },
        { value: "contain", label: "Show them whole" },
      ],
      { group: "layout", display: "buttons", help: "Fill the space cuts the edges off to fit the height; Show them whole leaves bands beside or above." },
    ),

    // Playing
    toggle("autoplay", "Play by itself", { default: false, group: "layout" }),
    number("interval", "Seconds per slide", { min: 2, max: 15, default: 6, group: "layout", when: { field: "autoplay", is: [true] } }),
    toggle("pauseOnHover", "Pause while the mouse is over it", { default: true, group: "layout", when: { field: "autoplay", is: [true] } }),
    select(
      "transition",
      "Change between slides",
      [
        { value: "slide", label: "Slide sideways" },
        { value: "fade", label: "Fade" },
        { value: "zoom", label: "Fade, with a slow zoom" },
      ],
      { group: "layout", help: "Visitors who ask their device for less motion always get a plain fade." },
    ),
    select(
      "controls",
      "Controls",
      [
        { value: "both", label: "Arrows and bars" },
        { value: "arrows", label: "Arrows" },
        { value: "dots", label: "Bars" },
        { value: "none", label: "None" },
      ],
      { group: "layout", help: "None: visitors swipe on phones; it should then play by itself." },
    ),

    // Rarely changed
    select(
      "speed",
      "How fast a slide changes",
      [
        { value: "normal", label: "Normal" },
        { value: "slow", label: "Slow" },
        { value: "fast", label: "Fast" },
      ],
      { group: "advanced", display: "buttons" },
    ),
    toggle("loop", "After the last slide, start again", { default: true, group: "advanced" }),
    select(
      "controlsTone",
      "Controls colour",
      [
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
      ],
      { group: "advanced", display: "buttons", help: "Dark reads better over pale photos." },
    ),
    toggle("videoSound", "Visitors can turn a video's sound on", { default: false, group: "advanced", help: "A small speaker button on video slides." }),
  ],
  universal: ["hideOn"],
  omitStyle: OWN_GROUND,
  upgrade: heroSlidesFromPhotos,
});

export const textBlock = defineSection({
  type: "text_block",
  label: "Text",
  description: "A heading, a few paragraphs and one optional button — the usual text section.",
  category: "Text & media",
  fields: [
    text("title", "Heading", { required: true }),
    richText("body", "Text"),
    link("link", "Button"),
    buttonStyleField("buttonStyle"),
    select(
      "textStyle",
      "Text style",
      [
        { value: "prose", label: "Several paragraphs" },
        { value: "plain", label: "Single paragraph" },
      ],
      { group: "advanced", help: "Single paragraph: one short text, with the lines closer together." },
    ),
    select(
      "spaceAbove",
      "Space above",
      [
        { value: "standard", label: "Standard" },
        { value: "none", label: "None" },
      ],
      { group: "advanced", help: "Choose None when the section above already leaves enough space — for example under Three photographs." },
    ),
  ],
  summaryKey: "title",
});

/**
 * Text built from BLOCKS — headings, paragraphs and buttons in any order. The
 * same section as the theme's `sb-rich-text`, setting for setting, so a page made
 * here reads the same way to a Liquid renderer.
 */
export const richTextSection = defineSection({
  type: "rich_text",
  label: "Text blocks",
  description: "Build text freely: several headings, paragraphs and buttons, in any order.",
  category: "Text & media",
  fields: [
    blocks("blocks", "Content", {
      max: 12,
      required: true,
      defaults: ["heading", "text"],
      blocks: [
        block(
          "heading",
          "Heading",
          [
            text("text", "Heading", { required: true }),
            select("level", "Size", [
              { value: "h2", label: "Large" },
              { value: "h3", label: "Small" },
            ]),
          ],
          { summaryKey: "text" },
        ),
        block("text", "Text", [
          richText("body", "Text", { required: true }),
          select("scale", "Text size", [
            { value: "body", label: "Normal" },
            { value: "lead", label: "Large — heading size" },
          ]),
        ]),
        block("button", "Button", [link("link", "Button", { required: true }), buttonStyleField("style", "Button style")]),
      ],
    }),
    select(
      "width",
      "Text width",
      [
        { value: "medium", label: "Medium" },
        { value: "narrow", label: "Narrow" },
        { value: "full", label: "Full width" },
      ],
      { group: "layout", help: "How wide the text runs before it wraps to the next line. Narrow is easiest to read." },
    ),
    select(
      "align",
      "Alignment",
      [
        { value: "left", label: "Left" },
        { value: "center", label: "Centre" },
      ],
      { group: "layout" },
    ),
  ],
});

export const itemList = defineSection({
  type: "item_list",
  label: "Two-column list",
  description: "Named items with a short text each, in two columns — like Our Services.",
  category: "Text & media",
  fields: [
    text("title", "Heading"),
    ...introFields(),
    select("source", "Items", [
      { value: "custom", label: "Items I write" },
      { value: "services", label: "The services list" },
    ]),
    blocks("items", "Items", {
      max: 24,
      required: true,
      when: { field: "source", is: ["custom"] },
      defaults: ["item", "item"],
      blocks: [block("item", "Item", [text("title", "Title", { required: true }), richText("body", "Text")], { summaryKey: "title" })],
    }),
  ],
  summaryKey: "title",
  source: (s) => (s.source === "services" ? SOURCES.services : null),
});

export const faq = defineSection({
  type: "faq",
  label: "Questions & answers",
  description: "Questions that open to their answer — written here, or taken from the FAQ entries.",
  category: "Text & media",
  fields: [
    text("title", "Heading", { when: { field: "placement", is: ["band"] } }),
    ...introFields({ field: "placement", is: ["band"] }),
    select("source", "Questions", [
      { value: "custom", label: "Questions I write" },
      { value: "all", label: "All FAQ entries" },
      { value: "category", label: "FAQ entries in one category" },
    ]),
    text("category", "Category", {
      required: true,
      when: { field: "source", is: ["category"] },
      suggest: "faqCategories",
      help: "One of the categories used on the FAQ entries.",
    }),
    blocks("questions", "Questions", {
      max: 40,
      required: true,
      when: { field: "source", is: ["custom"] },
      defaults: ["question"],
      blocks: [
        block(
          "question",
          "Question",
          [text("question", "Question", { required: true, max: 200 }), richText("answer", "Answer", { required: true })],
          { summaryKey: "question" },
        ),
      ],
    }),
    PLACEMENT_FIELD,
  ],
  summaryKey: "title",
  source: (s) => (s.source === "custom" ? null : SOURCES.faq),
});

export const mediaText = defineSection({
  type: "media_text",
  label: "Image with text",
  description: "A photograph beside a heading, text and an optional button — shape, width and alignment are yours to set.",
  category: "Text & media",
  fields: [
    text("eyebrow", "Small label", { max: 60, help: "Optional, above the heading." }),
    text("title", "Heading", { required: true }),
    richText("body", "Text"),
    image("image", "Image", { required: true }),
    link("link", "Button"),
    buttonStyleField("buttonStyle"),
    select(
      "align",
      "Image position",
      [
        { value: "left", label: "Image left" },
        { value: "right", label: "Image right" },
      ],
      { group: "layout" },
    ),
    select(
      "padding",
      "Width",
      [
        { value: "normal", label: "Standard" },
        { value: "wide", label: "Inset" },
      ],
      { group: "layout" },
    ),
    select(
      "imageWidth",
      "Image width",
      [
        { value: "half", label: "Half" },
        { value: "narrow", label: "Smaller" },
        { value: "wide", label: "Larger" },
      ],
      { group: "layout" },
    ),
    select(
      "verticalAlign",
      "Text beside the image",
      [
        { value: "center", label: "Middle" },
        { value: "top", label: "Top" },
        { value: "bottom", label: "Bottom" },
      ],
      { group: "layout" },
    ),
  ],
  summaryKey: "title",
});

export const captionedRow = defineSection({
  type: "captioned_row",
  label: "Three photographs",
  description: "A row of up to three captioned photographs.",
  category: "Images",
  fields: [imageList("images", "Photographs", { max: 3, required: true })],
});

export const fullImage = defineSection({
  type: "full_image",
  label: "Full-width image",
  description: "One photograph, edge to edge.",
  category: "Images",
  fields: [image("image", "Image", { required: true })],
  universal: ["hideOn"],
  omitStyle: OWN_GROUND,
});

export const productRail = defineSection({
  type: "product_rail",
  label: "Product carousel",
  description: "A scrolling row of products from a collection, or ones you choose.",
  category: "Catalogue",
  fields: [
    text("title", "Heading", { required: true }),
    ...introFields(),
    select("source", "Products from", [
      { value: "collection", label: "A collection" },
      { value: "products", label: "Products I choose" },
    ]),
    collection("collection", "Collection", {
      required: true,
      when: { field: "source", is: ["collection"] },
    }),
    products("products", "Products", {
      max: 24,
      required: true,
      when: { field: "source", is: ["products"] },
    }),
    number("limit", "How many", {
      min: 4,
      max: 24,
      default: 12,
      when: { field: "source", is: ["collection"] },
    }),
    ...carouselViewFields(),
    toggle("viewAll", "Show “view all”", { default: true }),
    ...showMoreLinkField(
      "Its text and link. Empty: “view all”, to the collection — with products you choose, give it a link.",
      { field: "viewAll", is: [true] },
    ),
  ],
  summaryKey: "title",
});

export const productMosaic = defineSection({
  type: "product_mosaic",
  label: "Product mosaic",
  description: "Ten products from a collection in the mosaic used on collection pages.",
  category: "Catalogue",
  fields: [text("title", "Heading"), ...introFields(), collection("collection", "Collection", { required: true })],
  summaryKey: "title",
});

export const collectionCarousel = defineSection({
  type: "collection_carousel",
  label: "Collection carousel",
  description: "A scrolling row of collection cards on an earth-coloured background.",
  category: "Catalogue",
  fields: [
    text("title", "Heading", { required: true, default: "Signature Collections" }),
    ...introFields(),
    select("source", "Collections", [
      { value: "signature", label: "Signature collections" },
      { value: "picked", label: "Collections I choose" },
    ]),
    collections("collections", "Collections", {
      max: 12,
      required: true,
      when: { field: "source", is: ["picked"] },
    }),
    carouselMaxField(12),
    ...carouselViewFields(),
    toggle("viewAll", "Show “view all”", { default: true }),
    ...showMoreLinkField("Its text and link. Empty: “view all”, to all collections.", { field: "viewAll", is: [true] }),
    ...collectionTextFields(),
    ...cardFields({ columns: false, names: false }),
  ],
  universal: ["hideOn"],
  omitStyle: OWN_GROUND,
  summaryKey: "title",
  source: (s) => s.source === "picked" ? null : SOURCES.collections,
});

export const projectCarousel = defineSection({
  type: "project_carousel",
  label: "Project carousel",
  description: "A scrolling row of project cards — the selected projects, or all of them.",
  category: "Catalogue",
  fields: [
    text("title", "Heading", { required: true, default: "Selected Projects" }),
    ...introFields(),
    select("source", "Projects", [
      { value: "selected", label: "Projects marked as selected" },
      { value: "all", label: "All projects, in order" },
    ]),
    carouselMaxField(8),
    ...carouselViewFields(),
    toggle("viewAll", "Show “view all”", { default: true }),
    ...showMoreLinkField("Its text and link. Empty: “view all”, to the projects page.", { field: "viewAll", is: [true] }),
  ],
  summaryKey: "title",
  source: () => SOURCES.projects,
});

export const projectCards = defineSection({
  type: "project_cards",
  label: "Projects",
  description: "Project cards, three across or one per row.",
  category: "Catalogue",
  fields: [
    text("title", "Heading", { required: true, default: "Selected Projects" }),
    select("source", "Projects", [
      { value: "selected", label: "Projects marked as selected" },
      { value: "all", label: "All projects, in order" },
    ]),
    number("limit", "How many", { min: 1, max: 12, default: 3 }),
    select(
      "view",
      "Layout",
      [
        { value: "m", label: "Three across" },
        { value: "l", label: "One per row" },
      ],
      { group: "layout" },
    ),
    toggle("viewAll", "Show “view all”", { default: true }),
    text("introTitle", "Intro heading", { help: "Optional text under the cards, in the same section." }),
    richText("introBody", "Intro text"),
    link("introLink", "Intro button"),
    buttonStyleField("introStyle", "Intro button style"),
  ],
  summaryKey: "title",
  source: () => SOURCES.projects,
});

export const productGrid = defineSection({
  type: "product_grid",
  label: "Product grid",
  description: "Products four across, from a collection or ones you choose.",
  category: "Catalogue",
  fields: [
    text("title", "Heading"),
    ...introFields(),
    select("source", "Products from", [
      { value: "collection", label: "A collection" },
      { value: "products", label: "Products I choose" },
    ]),
    collection("collection", "Collection", { required: true, when: { field: "source", is: ["collection"] } }),
    products("products", "Products", { max: 48, required: true, when: { field: "source", is: ["products"] } }),
    number("limit", "How many", { min: 4, max: 48, default: 12, when: { field: "source", is: ["collection"] } }),
    toggle("viewAll", "Show “view all”", { default: true, when: { field: "source", is: ["collection"] } }),
  ],
  summaryKey: "title",
});

export const collectionGrid = defineSection({
  type: "collection_grid",
  label: "Collection grid",
  description: "Collection cards four across.",
  category: "Catalogue",
  fields: [
    text("title", "Heading"),
    ...introFields(),
    select("source", "Collections", [
      { value: "listed", label: "All collections" },
      { value: "signature", label: "Signature collections" },
      { value: "picked", label: "Collections I choose" },
    ]),
    collections("collections", "Collections", { max: 24, required: true, when: { field: "source", is: ["picked"] } }),
    ...collectionTextFields(),
    ...cardFields({ columns: true, names: false }),
  ],
  summaryKey: "title",
  source: (s) => s.source === "picked" ? null : SOURCES.collections,
});

export const designerGrid = defineSection({
  type: "designer_grid",
  label: "Designers",
  description: "Designer portraits four across, in the order set on the designer entries.",
  category: "Catalogue",
  fields: [
    text("title", "Heading", { when: { field: "placement", is: ["band"] } }),
    ...introFields({ field: "placement", is: ["band"] }),
    number("limit", "How many", { min: 4, max: 200, default: 12 }),
    PLACEMENT_FIELD,
    toggle("showStudio", "Show the studio under the name", { default: true, group: "layout" }),
    toggle("grayscale", "Photos in black and white", { group: "layout", help: "Every portrait in black and white, as in the design." }),
    ...cardFields({ columns: true }),
  ],
  summaryKey: "title",
  source: () => SOURCES.designers,
});

export const gallery = defineSection({
  type: "gallery",
  label: "Gallery",
  description: "Photographs at their own proportions, each opening full screen.",
  category: "Images",
  fields: [
    text("title", "Heading", { when: { field: "placement", is: ["band"] } }),
    ...introFields({ field: "placement", is: ["band"] }),
    imageList("images", "Photographs", { max: 60, required: true }),
    PLACEMENT_FIELD,
  ],
  summaryKey: "title",
});

export const locations = defineSection({
  type: "locations",
  label: "Locations",
  description: "The showrooms and workshops, two across, from the location entries.",
  category: "Site",
  fields: [
    text("title", "Heading", { when: { field: "placement", is: ["band"] } }),
    ...introFields({ field: "placement", is: ["band"] }),
    PLACEMENT_FIELD,
  ],
  summaryKey: "title",
  source: () => SOURCES.locations,
});

/**
 * The Contact page's two columns — the contact channels, then the form. The
 * channels are the Contact channel entries themselves, so they are still edited
 * once, under Site-wide, and every page that lists them follows.
 */
export const contactDetails = defineSection({
  type: "contact_details",
  label: "Contact form",
  description: "The contact form, with the ways to reach us beside it — or the form on its own.",
  category: "Site",
  fields: [
    text("title", "Heading", { when: { field: "placement", is: ["band"] } }),
    ...introFields({ field: "placement", is: ["band"] }),
    toggle("showDetails", "Show contact details beside the form", { default: true }),
    textarea("types", "Inquiry types", {
      max: 1000,
      help: "One per line — what the “Type of inquiry” menu offers. Leave empty for General only.",
    }),
    PLACEMENT_FIELD,
  ],
  summaryKey: "title",
  source: (s) => (s.showDetails ? SOURCES.channels : null),
});

/** Retired from Add section: Contact form & details does this with its details switched off. */
export const contactForm = defineSection({
  type: "contact_form",
  label: "Contact form",
  description: "The contact form. Messages go to the address set for contact under Site-wide.",
  category: "Site",
  fields: [
    text("title", "Heading"),
    ...introFields(),
    textarea("types", "Inquiry types", {
      max: 1000,
      help: "One per line — what the “Type of inquiry” menu offers. Leave empty for General only.",
    }),
  ],
  summaryKey: "title",
  hidden: true,
});

export const goBack = defineSection({
  type: "go_back",
  label: "Go back link",
  description: "The underlined “go back” link that closes most pages.",
  category: "Site",
  fields: [
    text("label", "Link text", { default: "go back", max: 40 }),
    url("fallback", "If there is no previous page, go to", { default: "/" }),
  ],
  universal: ["hideOn"],
});

export const instagram = defineSection({
  type: "instagram",
  label: "Instagram",
  description: "The live Instagram feed, with a link to the profile.",
  category: "Site",
  fields: [
    carouselMaxField(10, 12),
    ...carouselViewFields(),
    select(
      "ratio",
      "Photo shape",
      [
        { value: "1:1", label: "Square (1:1)" },
        { value: "4:5", label: "Portrait (4:5)" },
        { value: "2:3", label: "Tall (2:3)" },
        { value: "3:2", label: "Landscape (3:2)" },
      ],
      { group: "layout" },
    ),
    imageList("fallback", "Fallback images", {
      max: 10,
      captions: false,
      crop: false,
      group: "advanced",
      help: "Shown only when the live Instagram feed cannot be reached.",
    }),
  ],
  universal: ["hideOn"],
  omitStyle: OWN_GROUND,
});

export const contactCta = defineSection({
  type: "contact_cta",
  label: "Contact prompt",
  description: "The closing “contact us” block, the same on every page.",
  category: "Site",
  fields: [],
  source: () => SOURCES.siteSettings,
});
