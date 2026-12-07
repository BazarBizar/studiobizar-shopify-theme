import { select } from "./fields";

/**
 * The one list of button looks every section offers, in the same order and under the
 * same names, so a button behaves the same wherever it sits. "Outlined" is Figma's
 * button (a hairline frame, no fill); "Filled" is the same frame with the text colour
 * poured in.
 *
 * Pages saved before this list stored "solid" for what is drawn as Outlined; that no
 * longer matches an option, so a read gives the default (Outlined) — the same picture.
 */
export const BUTTON_STYLES = [
  { value: "outline", label: "Outlined" },
  { value: "filled", label: "Filled" },
  { value: "text", label: "Underlined text" },
] as const;

export type ButtonStyleValue = (typeof BUTTON_STYLES)[number]["value"];

/** A button's look, as a segmented choice — the same control wherever a button has one. */
export const buttonStyleField = <K extends string>(
  key: K,
  label = "Button style",
  opts: Omit<NonNullable<Parameters<typeof select>[3]>, "default" | "display"> & { default?: ButtonStyleValue } = {},
) => select(key, label, BUTTON_STYLES, { display: "buttons", ...opts });

