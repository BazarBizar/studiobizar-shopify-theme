# Figma match — what to set in the admin panel

The code now follows Figma (type weights, line-height, buttons, spacing, footer
phone layout). These items are **stored data** in the Theme Builder / page
builder, so the code cannot change them: set them in the panel, then **Publish**.

Label names below are the ones in the panel. Values are from Figma (canvas
1728px desktop, 393px phone).

## 1. Theme Builder → Header

| Setting | Set to | Figma |
|---|---|---|
| Over the top of the page | **on** | header sits on the hero, transparent until scroll |
| Text colour over the page | `#EBE8E3` | white-ish text on the hero |
| Line under the header | **on** | 1px hairline, full width |
| Space above and below | **20** | the bar's top padding |
| Space below only (overrides the above) | **14** | with the 20px row that makes the Figma 54px bar |
| Space between elements | **35** | menu items are 35px apart |
| Stay at the top while scrolling | on | |
| Shadow while scrolling | off | Figma has none |
| Get smaller while scrolling | off | B2C does not shrink |

Note: "Space above only" / "Space below only" are new; each overrides the shared
"Space above and below" for its side. Leave them empty to keep the old behaviour.

Phone arrangement ("Arrangement" → Phones & tablets):
- Left: **menu toggle** (hamburger)
- Right: language, account, search, cart
- No logo on the left; Figma's phone header shows the hamburger on the left.

## 2. Theme Builder → Footer

| Setting | Set to | Figma |
|---|---|---|
| Space above | **40** | column headings sit 40px under the top edge |
| Space below | **46** | last row is 46px above the bottom edge |
| Space between columns | **197** | already the default |
| Columns on phones | **Links in a row, centred** | three link columns side by side, centred text |
| Line above the footer | off | none in Figma |

Bottom bar (Belgium - (EUR) and © Studio Bizar):
- Desktop: put **both on the right**, not the centre. Figma has them right-aligned,
  on the same row as the newsletter field.
- Phones: centred (the "Links in a row, centred" option centres them).
- Region text element: set its size to the **16px** option (it is on 14px).

## 3. Page builder → Home (desktop)

| Section | Set to | Figma |
|---|---|---|
| Hero / slideshow | height ≈ **1117px** at 1728 wide (about 65% of width), full width | 1728 × 1117 |
| Hero → starts under the header | follows from "Over the top of the page" above | y = 0 |
| Our Story: gap between image and heading | **40px** (section top padding) | currently 104px |
| New In, Monthly Selection | nothing to do: the button is always under the row now | |

## 4. Page builder → Home (phones)

Figma's phone Landing order, top to bottom:

1. Hero (590px tall, header over it)
2. **Our Story** (heading, text, "read more")
3. Image row
4. **Selected Projects**
5. **Signature Collections** (light band, one 374px-wide card at a time)
6. **Our Services**
7. Image row, "join our community"
8. Footer

Today's phone order follows the desktop order (Our Services first). Reorder the
sections to match, or accept the desktop order — it is a content choice, not a
styling error.

## 5. Page builder → Our Story and Contact (phones)

- **Our Story:** hero image (590px, under the header) first; heading is **20px**
  (an H2-sized heading, not the 30px page title); the page background is already
  the right blue (`#47515C`).
- **Contact:** the intro sentence comes first (20px), then the "Contact" heading
  (20px); the page title there is not 30px.

## 5b. Page builder → Collections (desktop)

- **Reset the paragraph text style on the `collections_main` section** (Design →
  Text → Paragraph): it is stored as font **Work Sans**, weight **500**,
  transform **Each Word**. Set font = default (Helvetica Neue), weight = default,
  transform = none. This is why card titles and "by …" lines show every word
  capitalised. No other page has such an override.
- Figma also shows an intro paragraph (569px) and a filter row ("sort by",
  "view: by type / by collection") above the grid, plus page numbers below it.

## 5c. Page builder → other pages

- **Our Services:** Figma opens with a hero image and a 24px "Design Program"
  heading; the page here uses a 36px title and no hero.
- **Collections detail:** the "The Designer" band is 808px tall in Figma (1118px
  here); Figma has no paragraph under the collection title.
- **Shop detail:** the sample product's description is the literal text
  `OUT_OF_COLLECTION_NO_STOCK`; fix it on the product in Shopify.
- **Our Designers:** the intro text is still the placeholder; Figma uses
  black-and-white portraits.

## 6. Fonts and assets (not in the panel)

- **Helvetica Neue** is licensed: add the `.woff2` files to `app/fonts/` and wire
  `next/font/local` (the worked example is in the comment at the top of
  `app/layout.tsx`). Until then Windows/Android show Arial, which has no
  weight 300, so small text looks heavier than Figma.
- **Forma DJR Mono** (footer tagline, 12px) and **Alverata** (the "new" badge,
  12px, 600, uppercase) are not loaded yet; they need files and licences too.
- The seed images (`.../files/project1.png` etc.) return 404 on Shopify, so
  project and product pictures are blank in local dev. Re-upload them.

## 7. After publishing, check

- Header over the hero turns solid at ~8px of scroll, fades over 0.3s.
- Footer at 393px: three link columns on one row, social icons on one row, ©
  centred.
- Buttons are 249×31 on desktop and 214×28 on phones everywhere.

## What the code now does (no panel setting needed)

- **Type:** weights from Figma (h1–h4 and buttons 700, product titles 500, small
  text 300, body 400); line-height 100% (`--sb-lh`); letter-spacing 0 everywhere;
  H1 in Title Case; filters, footer headings and the "new" badge uppercase.
- **Buttons:** one control — outlined, 249×31 on desktop, 214×28 on phones; the
  "view all" button sits under its row on the gutter; enquire is 46px tall.
- **Colours:** `--sb-muted` is full-strength (Figma has no tinted text); mocha is
  `#521011` on desktop and `#4a3c3f` on phones.
- **Spacing:** paragraphs 569px wide; 25px heading→text and text→button; product
  card caption 15px under the image; service rows name | text.
- **Motion:** 0.3s ease on the header, 400/700ms tokens elsewhere
  (`--sb-duration-*`), smooth scroll; all of it follows reduced-motion.
- **Pages:** project gallery as a framed slider; "Other projects" and the
  designer's pieces on a light band; collection hero 64.6vw tall; designer
  portrait/text placed as in Figma; contact rows two-column on phones.
- **Admin:** footer option "Links in a row, centred"; header "Space above only" /
  "Space below only".

## Not committed yet

The new mobile PDFs in `public/figma/Mobile` total about 160MB and replaced the
older ones. Do not commit them as-is: keep them outside the repo or use Git LFS.
