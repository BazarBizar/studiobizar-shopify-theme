import { select, textarea } from "./fields";

/**
 * The words above a section — the same three wherever a section has a heading, so a
 * heading behaves the same everywhere: the Heading itself (each section keeps its own,
 * with its own default), then an Intro under it and where the two sit. Drawn by the
 * one `SectionHeader` (Next) / `sb-section-header` (theme).
 */
export const HEADING_ALIGN = [
  { value: "left", label: "Left" },
  { value: "center", label: "Centre" },
] as const;

type When = { field: string; is: readonly (string | boolean)[] };

export const introFields = (when?: When) =>
  [
    textarea("intro", "Intro", { max: 600, help: "Optional — a few lines under the heading.", ...(when ? { when } : {}) }),
    select("headingAlign", "Heading alignment", HEADING_ALIGN, { group: "layout", ...(when ? { when } : {}) }),
  ] as const;
