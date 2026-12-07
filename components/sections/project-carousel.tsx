import { ProjectCard } from "@/components/project/project-card";
import type { ButtonVariant } from "@/components/ui/button";
import { RowHeading, RowMore } from "@/components/sections/row-heading";
import { Carousel } from "@/components/ui/carousel";
import { Container } from "@/components/ui/container";
import type { CarouselView } from "@/lib/page-builder/carousel-view";
import type { ProjectCard as ProjectCardType } from "@/lib/shopify/entities";

/**
 * Project cards in a row that scrolls — the same cards as "Selected Projects", three
 * across on desktop with the arrows, and the next one peeking in on a phone. The
 * builder's carousel settings (items across, how far an arrow moves) arrive as `view`;
 * `more` is the button under the row.
 */
export function ProjectCarousel({
  title,
  intro,
  align,
  projects,
  view,
  more,
}: {
  title: string;
  intro?: string;
  align?: "left" | "center";
  projects: ProjectCardType[];
  view: CarouselView;
  more?: { href: string; label: string; variant?: ButtonVariant };
}) {
  if (projects.length === 0) return null;

  return (
    <Container className="pb-section">
      <RowHeading title={title} intro={intro} align={align} />
      <Carousel
        ariaLabel={title}
        slideClassName="w-[87%] sm:w-[calc(50%-0.3125rem)] lg:w-[calc(33.333%-0.42rem)]"
        perView={view.perView}
        step={view.step}
      >
        {projects.map((project) => (
          <ProjectCard key={project.handle} project={project} view="m" />
        ))}
      </Carousel>
      <RowMore href={more?.href} label={more?.label} variant={more?.variant} />
    </Container>
  );
}
