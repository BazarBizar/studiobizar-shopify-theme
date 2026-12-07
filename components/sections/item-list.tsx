import { RowHeading } from "@/components/sections/row-heading";
import { Container } from "@/components/ui/container";

export type ListItem = { key: string; title: string; html: string };

/**
 * "Our Services": a heading, then named items with a short text each, in two
 * columns on desktop (x=20 and x=874 in the design).
 */
export function ItemList({
  title,
  intro,
  align,
  items,
}: {
  title?: string;
  intro?: string;
  align?: "left" | "center";
  items: ListItem[];
}) {
  if (items.length === 0) return null;

  return (
    <Container className="pb-section">
      <RowHeading title={title} intro={intro} align={align} />
      {/* Two columns in the design, at x=20 and x=874 (20px between them); inside each, the
          name sits left (285px) and its text right, 400px wide. */}
      <ul className="grid gap-x-5 gap-y-10 lg:grid-cols-2 lg:gap-y-6">
        {items.map((item) => (
          <li key={item.key} className="lg:grid lg:grid-cols-[285px_1fr] lg:gap-x-0">
            <h3 className="text-h3">{item.title}</h3>
            {item.html && (
              <div
                className="sb-prose mt-2 max-w-[25rem] lg:mt-0"
                dangerouslySetInnerHTML={{ __html: item.html }}
              />
            )}
          </li>
        ))}
      </ul>
    </Container>
  );
}
