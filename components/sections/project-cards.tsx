import { ProjectCard } from "@/components/project/project-card";
import { RowHeading, RowMore } from "@/components/sections/row-heading";
import type { ButtonVariant } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import type { ProjectCard as ProjectCardType } from "@/lib/shopify/entities";

/**
 * A heading and a row of project cards — "Selected Projects" on the landing page.
 * `m` is three across, `l` one full-bleed project per row, the same two densities
 * `/projects` offers. `children` sits under the cards inside the same band.
 */
export function ProjectCards({
  title,
  href,
  projects,
  view = "m",
  moreVariant,
  children,
}: {
  title: string;
  href?: string;
  projects: ProjectCardType[];
  view?: "l" | "m";
  /** The look of the “view all” button under the row (one per row layout). */
  moreVariant?: ButtonVariant;
  children?: React.ReactNode;
}) {
  if (projects.length === 0) return null;

  // Figma's landing "Selected Projects": the pictures first, edge to edge with a hairline
  // between, then the heading, the intro and its button underneath.
  if (children && view === "m") {
    return (
      <Container className="pb-section">
        <ul className="grid gap-px sm:grid-cols-3">
          {projects.map((project) => (
            <li key={project.handle}>
              <ProjectCard project={project} view={view} bare />
            </li>
          ))}
        </ul>
        <h2 className="text-h2 mt-5">{title}</h2>
        <div className="mt-[25px]">{children}</div>
      </Container>
    );
  }

  return (
    <Container className="pb-section">
      <RowHeading title={title} />
      <ul
        className={
          view === "l"
            ? "flex flex-col gap-16"
            : "grid gap-grid-gap gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {projects.map((project) => (
          <li key={project.handle}>
            <ProjectCard project={project} view={view} />
          </li>
        ))}
      </ul>

      <RowMore href={href} variant={moreVariant} />
      {children}
    </Container>
  );
}
