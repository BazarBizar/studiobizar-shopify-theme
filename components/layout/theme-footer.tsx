import type { Surface } from "@/components/layout/page-shell";
import { SectionRenderer } from "@/components/page-builder/section-renderer";
import { Container } from "@/components/ui/container";
import { designStyle } from "@/lib/page-builder/design";
import { HEX_COLOR } from "@/lib/page-builder/fields";
import { ZONES, type FooterLayout, type ThemeElement, type MenuRef, type ThemeLayoutContent } from "@/lib/theme-builder/layout";
import { cn } from "@/lib/utils/cn";

import { ElementRun, responsivePadding } from "./theme-elements";
import { loadThemeData } from "./theme-header";

/**
 * The footer as the Theme Builder composed it: columns of elements, then a bottom
 * bar. Drawn only once a layout has been PUBLISHED — until then `Footer` draws the
 * original. On the page's footer ground (olive on most pages) unless a background
 * is chosen, as the original. Its sections (page builder sections) open it, above the
 * columns, on the same ground unless a section chooses its own.
 */

export function footerMenus(footer: FooterLayout): MenuRef[] {
  const all = [...footer.columns.flatMap((column) => column.elements), ...ZONES.flatMap((zone) => footer.bottom[zone])];
  return [...new Set(all.filter((element) => element.type === "menu").map((element) => element.settings.menu as MenuRef))];
}

/** Phone layout "Links in a row, centred" — how a column behaves, by what it holds. */
function groupedColumn(elements: ThemeElement[]): string {
  if (elements.length > 0 && elements.every((element) => element.type === "menu")) return "items-center text-center lg:items-stretch lg:text-left";
  if (elements.length > 0 && elements.every((element) => element.type === "social")) return "col-span-3 items-center mt-6 lg:col-span-1 lg:mt-0 lg:items-stretch";
  return "col-span-3 lg:col-span-1";
}

export async function ThemeFooter({
  content,
  surface,
  preview = false,
}: {
  content: ThemeLayoutContent;
  surface: Surface;
  preview?: boolean;
}) {
  const footer = { ...content.footer, style: { ...content.footer.style, mobileColumns: "grouped" as const } }; // TEMP-TEST
  const data = await loadThemeData(content, footerMenus(footer));
  const { style: designVars, attrs: designAttrs } = designStyle(footer.style.design);
  const top = responsivePadding(footer.style.paddingTop, "top");
  const bottomPad = responsivePadding(footer.style.paddingBottom, "bottom");
  const color = (value: string) => (HEX_COLOR.test(value) ? value : undefined);

  const style: Record<string, string> = {
    ...designVars,
    // The first column takes the room; the others size to their content, as the original.
    "--sb-cols": `minmax(0,1fr) ${"auto ".repeat(Math.max(0, footer.columns.length - 1)).trim()}`.trim(),
    "--sb-col-gap": `${footer.style.columnGap}px`,
  };
  const background = color(footer.style.background);
  const text = color(footer.style.color);
  if (background) {
    style.backgroundColor = background;
    style["--sb-background"] = background;
  }
  if (text) {
    style.color = text;
    style["--sb-foreground"] = text;
  }
  if (footer.style.border) style.borderTop = `1px solid ${color(footer.style.borderColor) ?? "var(--sb-border)"}`;

  const bottom = footer.bottom;
  const centred = bottom.center.length > 0;

  return (
    <footer
      id="site-footer"
      data-theme-footer=""
      data-surface={background ? undefined : surface}
      {...designAttrs}
      className="bg-background text-foreground"
      style={style as React.CSSProperties}
    >
      {footer.sections.length ? (
        <div data-theme-sections="footer">
          <SectionRenderer sections={footer.sections} context={{ pageTitle: "Studio Bizar", preview }} />
        </div>
      ) : null}
      {/* Figma: the footer's content sits 40px in from each edge (monogram/columns at x41, socials end at x1689 of 1728), not on the 20px page gutter. */}
      <Container className="lg:px-10">
        <div {...top.attrs} {...bottomPad.attrs} style={{ ...top.style, ...bottomPad.style } as React.CSSProperties} className="pt-12 pb-4">
          <div
            className={cn(
              "grid gap-x-4 gap-y-12 lg:gap-x-[var(--sb-col-gap)] lg:[grid-template-columns:var(--sb-cols)]",
              footer.style.mobileColumns === "two" ? "grid-cols-2" : footer.style.mobileColumns === "grouped" ? "grid-cols-3" : "grid-cols-1",
            )}
          >
            {footer.columns.map((column) => (
              <div
                key={column.id}
                className={cn(
                  "flex min-w-0 flex-col",
                  // Figma (393px): the brand/newsletter block and the social icons run the full
                  // width, the three link menus share a row with their text centred, and
                  // everything under the menus is centred too.
                  footer.style.mobileColumns === "grouped" && groupedColumn(column.elements),
                )}
              >
                <ElementRun elements={column.elements} data={data} gap={28} axis="column" />
              </div>
            ))}
          </div>

          <div
            className={cn(
              "text-caption mt-4 flex flex-col",
              footer.style.mobileColumns === "grouped" && "max-sm:items-center max-sm:text-center",
              centred ? "sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center" : "sm:flex-row sm:items-center sm:justify-between",
            )}
          >
            {ZONES.map((zone) =>
              !centred && zone === "center" ? null : (
                <div
                  key={zone}
                  className={cn(
                    "flex flex-col sm:flex-row sm:items-center",
                    footer.style.mobileColumns === "grouped" && "max-sm:items-center",
                    zone === "center" ? "sm:justify-center" : zone === "right" ? "sm:justify-end" : "sm:justify-start",
                  )}
                >
                  <ElementRun elements={bottom[zone]} data={data} gap={48} axis="stack" />
                </div>
              ),
            )}
          </div>
        </div>
      </Container>
    </footer>
  );
}
