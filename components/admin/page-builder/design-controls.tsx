"use client";

import {
  ChevronRightIcon,
  RotateCcwIcon,
  RotateCwSquareIcon,
} from "lucide-react";
import * as React from "react";

import { Button } from "@/components/admin/ui/button";
import { Input } from "@/components/admin/ui/input";
import { Label } from "@/components/admin/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/admin/ui/select";
import { Switch } from "@/components/admin/ui/switch";
import {
  ALIGNMENT_LABEL,
  ALIGNMENTS,
  ANIMATIONS,
  ANIMATION_GROUPS,
  contrastRatio,
  DEVICE_LABELS,
  DEVICES,
  FONT_WEIGHTS,
  FONTS,
  fontStack,
  CUSTOM_RATIO,
  getAt,
  IMAGE_FOCUS,
  IMAGE_FOCUS_LABEL,
  IMAGE_RATIOS,
  DEFAULT_ANIMATION,
  DEFAULT_ANIMATION_MS,
  MAX_ANIMATION_MS,
  MIN_ANIMATION_MS,
  MAX_CUSTOM_RATIO,
  MAX_IMAGE_HEIGHT,
  MAX_IMAGE_WIDTH,
  MIN_IMAGE_SIZE,
  OWN_RATIO,
  inheritedFrom,
  normalizeEffect,
  resolveResponsive,
  setAt,
  TEXT_TRANSFORMS,
  type AnimationEffect,
  type DesignValue,
  type Device,
  type FontId,
  type ImageFocus,
  type ImageOrientation,
  type ImageRatio,
  type Responsive,
} from "@/lib/page-builder/design";
import type { DesignPart, ImageRef } from "@/lib/page-builder/fields";
import { cn } from "@/lib/utils/cn";

import { DEVICE_ICONS, useEditorDevice } from "./editor-device";
import { ColorField, ImageField } from "./field-controls";

/**
 * THE DESIGN PANEL — the editor for a `design` value (`lib/page-builder/design.ts`),
 * the same everywhere one is offered: a section's Style tab, a slide, later a header
 * element.
 *
 * Built for someone who has never written CSS:
 *  - every control starts EMPTY, showing the brand's own value as "Default" — so it is
 *    always clear what has been changed, and the page looks as designed until it is;
 *  - each changed control has its own reset (↺), and nothing else is touched by it;
 *  - a control that differs per device carries the device icon; it edits the device
 *    chosen at the top (which is also the preview's width), and says when the value
 *    shown is inherited from a larger screen;
 *  - parts fold away, so the panel is short until a part is opened.
 */

type Props = {
  value: DesignValue;
  onChange: (value: DesignValue) => void;
  parts: readonly DesignPart[];
  /** Part names shown open at first. */
  open?: readonly DesignPart[];
  /**
   * Who owns "Show on devices" when it is not only the design's own `hide` — a section,
   * whose older "Show on" setting is folded into these same three switches.
   */
  visibility?: {
    hidden: readonly Device[];
    onChange: (hidden: Device[]) => void;
  };
  /** Off for the site style: text alignment belongs to a section, not to the whole site. */
  align?: boolean;
  /**
   * What the section's own Layout (Content tab) already sets — its alignment, heading
   * size, width or height, each with an exact px value beside its quick choices. Not
   * offered here a second time: one setting, one place. A text alignment stored here
   * before still shows, so it can be reset.
   */
  fromLayout?: FromLayout;
  /**
   * What the section actually draws (reported by the preview). Typography then offers
   * only headings, text or buttons it HAS — a control that does nothing reads as broken.
   * Absent: everything is offered.
   */
  contents?: {
    heading: boolean;
    text: boolean;
    button: boolean;
    container?: boolean;
  } | null;
};

type Path = readonly (string | number)[];

export type FromLayout = {
  align?: boolean;
  headingSize?: boolean;
  width?: boolean;
  height?: boolean;
};

export function DesignControls({
  value,
  onChange,
  parts,
  open = [],
  visibility,
  align = true,
  contents = null,
  fromLayout = {},
}: Props) {
  const get = (path: Path) => getAt(value, path);
  const set = (path: Path, next: unknown) => onChange(setAt(value, path, next));
  const has = (part: DesignPart) => parts.includes(part);

  const changed = (keys: (keyof DesignValue)[]) =>
    keys.some((key) => value[key] !== undefined);
  // A group with nothing to style is not shown at all — not shown and explained.
  const hasText =
    !contents || contents.heading || contents.text || contents.button;

  return (
    <div className="space-y-2">
      {has("typography") && hasText && (
        <Part
          title="Typography"
          changed={changed(["heading", "text", "button", "align"])}
          defaultOpen={open.includes("typography")}
        >
          <TypographyPart
            get={get}
            set={set}
            align={align && (!fromLayout.align || get(["align"]) !== undefined)}
            headingSize={!fromLayout.headingSize}
            contents={contents}
          />
        </Part>
      )}
      {has("buttons") && contents?.button !== false && (
        <Part
          title="Buttons"
          changed={changed(["buttonLook"])}
          defaultOpen={open.includes("buttons")}
        >
          <ButtonsPart get={get} set={set} />
        </Part>
      )}
      {/* A section's background, spacing and corners/shadow are not drawn here: its
          Style tab gathers them with the section's own colour, spacing and line, one
          group each (section-editor.tsx). */}
      {has("images") && (
        <Part
          title="Images"
          changed={changed(["images"])}
          defaultOpen={open.includes("images")}
        >
          <ImagesPart get={get} set={set} />
        </Part>
      )}
      {has("layout") &&
        layoutShows(get, contents?.container !== false, fromLayout) && (
          <Part
            title="Width & height"
            changed={changed(["maxWidth", "minHeight", "verticalAlign"])}
            defaultOpen={open.includes("layout")}
          >
            <LayoutPart
              get={get}
              set={set}
              width={contents?.container !== false && !fromLayout.width}
              height={!fromLayout.height}
            />
          </Part>
        )}
      {has("animation") && (
        <Part
          title="Animation"
          changed={changed(["animation"])}
          defaultOpen={open.includes("animation")}
        >
          <AnimationPart get={get} set={set} />
        </Part>
      )}
      {has("visibility") && (
        <Part
          title="Show on devices"
          changed={
            visibility ? visibility.hidden.length > 0 : changed(["hide"])
          }
          defaultOpen={open.includes("visibility")}
        >
          <VisibilityPart get={get} set={set} visibility={visibility} />
        </Part>
      )}
    </div>
  );
}

export type PartProps = {
  get: (path: Path) => unknown;
  set: (path: Path, next: unknown) => void;
};

/* -------------------------------------------------------------------------- *
 * Parts
 * -------------------------------------------------------------------------- */

const TARGETS = [
  { value: "heading", label: "Headings" },
  { value: "text", label: "Text" },
  { value: "button", label: "Buttons" },
] as const;

function TypographyPart({
  get,
  set,
  align,
  headingSize = true,
  contents,
}: PartProps & {
  align: boolean;
  headingSize?: boolean;
  contents: Props["contents"];
}) {
  const offered = TARGETS.filter(
    (option) => !contents || contents[option.value],
  );
  const [chosen, setTarget] = React.useState<"heading" | "text" | "button">(
    "heading",
  );
  // The chosen one when the section has it; else the first it has.
  const target = offered.some((option) => option.value === chosen)
    ? chosen
    : (offered[0]?.value ?? "text");
  // A button's colours are under Buttons (with its line, corners and spacing), and it
  // keeps a one-line height, so neither is offered here.
  const isButton = target === "button";
  const base = [target] as const;

  return (
    <div className="space-y-4">
      {/* A choice of one is no choice: with only text (or only buttons), no switch. */}
      {offered.length > 1 ? (
        <Segmented
          label="Style for"
          value={target}
          options={offered.map((option) => ({ ...option }))}
          onChange={(next) =>
            setTarget((next ?? "heading") as "heading" | "text" | "button")
          }
        />
      ) : null}

      <Row
        label="Font"
        onReset={
          get([...base, "font"])
            ? () => set([...base, "font"], undefined)
            : undefined
        }
      >
        <Select
          value={(get([...base, "font"]) as string | undefined) ?? "default"}
          onValueChange={(next) =>
            set([...base, "font"], next === "default" ? undefined : next)
          }
        >
          <SelectTrigger className="h-8 w-full text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default" className="text-xs">
              Default (Helvetica Neue)
            </SelectItem>
            {FONTS.map((font) => (
              <SelectItem key={font.id} value={font.id} className="text-xs">
                <span style={{ fontFamily: fontStack(font.id as FontId) }}>
                  {font.label}
                </span>
                <span className="text-muted-foreground ms-1.5 text-[10px]">
                  {font.style}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Row>

      {target === "heading" && !headingSize ? (
        <p className="text-muted-foreground text-[11px]">
          The headings’ size is under Heading size, in the Content tab.
        </p>
      ) : (
        <ResponsiveSlider
          label="Size"
          unit="px"
          min={8}
          max={target === "heading" ? 160 : isButton ? 32 : 48}
          step={1}
          value={get([...base, "size"]) as Responsive<number> | undefined}
          placeholder="Default"
          onChange={(next) => set([...base, "size"], next)}
        />
      )}

      {isButton ? null : (
        <Row
          label="Colour"
          onReset={
            get([...base, "color"])
              ? () => set([...base, "color"], undefined)
              : undefined
          }
        >
          <ColorField
            inputId={`design-${target}-color`}
            value={(get([...base, "color"]) as string | undefined) ?? ""}
            onChange={(next) => set([...base, "color"], next || undefined)}
          />
        </Row>
      )}

      <More
        label="Weight, line height, letter spacing, letter case"
        changed={["weight", "lineHeight", "letterSpacing", "transform"].some(
          (key) => get([...base, key]) !== undefined,
        )}
      >
        <Row
          label="Weight"
          onReset={
            get([...base, "weight"])
              ? () => set([...base, "weight"], undefined)
              : undefined
          }
        >
          <Select
            value={String(
              (get([...base, "weight"]) as number | undefined) ?? "default",
            )}
            onValueChange={(next) =>
              set(
                [...base, "weight"],
                next === "default" ? undefined : Number(next),
              )
            }
          >
            <SelectTrigger className="h-8 w-full text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default" className="text-xs">
                Default
              </SelectItem>
              {FONT_WEIGHTS.map((weight) => (
                <SelectItem
                  key={weight.value}
                  value={String(weight.value)}
                  className="text-xs"
                >
                  <span style={{ fontWeight: weight.value }}>
                    {weight.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Row>

        {isButton ? null : (
          <ResponsiveSlider
            label="Line height"
            unit="×"
            min={0.8}
            max={2.6}
            step={0.05}
            value={
              get([...base, "lineHeight"]) as Responsive<number> | undefined
            }
            placeholder="Default"
            onChange={(next) => set([...base, "lineHeight"], next)}
          />
        )}

        <ResponsiveSlider
          label="Letter spacing"
          unit="px"
          min={-3}
          max={12}
          step={0.1}
          value={
            get([...base, "letterSpacing"]) as Responsive<number> | undefined
          }
          placeholder="Default"
          onChange={(next) => set([...base, "letterSpacing"], next)}
        />

        <Row
          label="Letter case"
          onReset={
            get([...base, "transform"])
              ? () => set([...base, "transform"], undefined)
              : undefined
          }
        >
          <Segmented
            label="Letter case"
            hideLabel
            value={(get([...base, "transform"]) as string | undefined) ?? ""}
            options={TEXT_TRANSFORMS.map((option) => ({
              value: option.value,
              label: option.label,
            }))}
            onChange={(next) => set([...base, "transform"], next)}
          />
        </Row>
      </More>

      {align ? (
        <div className="border-t pt-4">
          <ResponsiveChoice
            label="Text alignment"
            value={get(["align"]) as Responsive<string> | undefined}
            options={ALIGNMENTS.map((value) => ({
              value,
              label: ALIGNMENT_LABEL[value] ?? value,
            }))}
            onChange={(next) => set(["align"], next)}
          />
        </div>
      ) : null}
    </div>
  );
}

/**
 * The buttons' colours (as they are, and under the pointer — Elementor's Normal and
 * Hover), line, corners and the space in and around them. The font, size and letter
 * case are under Typography → Buttons.
 */
function ButtonsPart({ get, set }: PartProps) {
  const [state, setState] = React.useState<"normal" | "hover">("normal");
  const hover = state === "hover";
  const key = (normal: string, onHover: string) =>
    ["buttonLook", hover ? onHover : normal] as const;
  const colours = [
    { label: "Background", path: key("background", "hoverBackground") },
    { label: "Text", path: key("color", "hoverColor") },
    { label: "Line", path: key("borderColor", "hoverBorderColor") },
  ];
  const background =
    (get(["buttonLook", "background"]) as string | undefined) ?? "";
  const text = (get(["buttonLook", "color"]) as string | undefined) ?? "";
  const hard = background && text && contrastRatio(background, text) < 4.5;
  // A new background with no text colour beside it (as it is, or under the pointer)
  // gets a readable one too — the design's dark wood or earth, still the editor's
  // to change. In one change, so neither write undoes the other.
  const setColour = (path: readonly [string, string], next: string) => {
    const textKey =
      path[1] === "background"
        ? "color"
        : path[1] === "hoverBackground"
          ? "hoverColor"
          : null;
    if (next && textKey && !get(["buttonLook", textKey])) {
      const readable =
        contrastRatio(next, "#302f2d") >= contrastRatio(next, "#ebe8e3")
          ? "#302f2d"
          : "#ebe8e3";
      const look =
        (get(["buttonLook"]) as Record<string, unknown> | undefined) ?? {};
      set(["buttonLook"], { ...look, [path[1]]: next, [textKey]: readable });
      return;
    }
    set(path, next || undefined);
  };
  const number = (path: readonly string[]) => get(path) as number | undefined;
  const responsive = (path: readonly string[]) =>
    get(path) as Responsive<number> | undefined;

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-xs">
        Filled and outlined buttons take all of these; a text link only its
        colours. Font and size are under Typography.
      </p>
      <Segmented
        label="Colours"
        value={state}
        options={[
          { value: "normal", label: "Normal" },
          { value: "hover", label: "Under the pointer" },
        ]}
        onChange={(next) => setState(next === "hover" ? "hover" : "normal")}
      />
      {colours.map((colour) => (
        <Row
          key={colour.label}
          label={colour.label}
          onReset={
            get(colour.path) ? () => set(colour.path, undefined) : undefined
          }
        >
          <ColorField
            inputId={`design-button-${colour.path[1]}`}
            value={(get(colour.path) as string | undefined) ?? ""}
            onChange={(next) =>
              setColour(colour.path, typeof next === "string" ? next : "")
            }
          />
        </Row>
      ))}
      {hover ? (
        <p className="text-muted-foreground text-xs">
          Empty: the button keeps its colours and dims slightly.
        </p>
      ) : null}
      {!hover && hard ? (
        <p className="text-xs text-amber-600 dark:text-amber-500">
          The text is hard to read on this background — choose a lighter or
          darker one.
        </p>
      ) : null}

      <div className="space-y-4 border-t pt-4">
        <Slider
          label="Rounded corners"
          unit="px"
          min={0}
          max={100}
          step={1}
          value={number(["buttonLook", "radius"])}
          placeholder="0"
          onChange={(next) => set(["buttonLook", "radius"], next)}
        />
        <More
          label="Line thickness, space inside and around"
          changed={["borderWidth", "padX", "padY", "spaceAbove", "gap"].some(
            (key) => get(["buttonLook", key]) !== undefined,
          )}
        >
          <Slider
            label="Line thickness"
            unit="px"
            min={0}
            max={10}
            step={1}
            value={number(["buttonLook", "borderWidth"])}
            placeholder="Default"
            onChange={(next) => set(["buttonLook", "borderWidth"], next)}
          />
          <ResponsiveSlider
            label="Space inside, left and right"
            unit="px"
            min={0}
            max={120}
            step={1}
            value={responsive(["buttonLook", "padX"])}
            placeholder="Default"
            onChange={(next) => set(["buttonLook", "padX"], next)}
          />
          <ResponsiveSlider
            label="Space inside, top and bottom"
            unit="px"
            min={0}
            max={60}
            step={1}
            value={responsive(["buttonLook", "padY"])}
            placeholder="Default"
            onChange={(next) => set(["buttonLook", "padY"], next)}
          />
          <ResponsiveSlider
            label="Space above the buttons"
            unit="px"
            min={0}
            max={200}
            step={1}
            value={responsive(["buttonLook", "spaceAbove"])}
            placeholder="Default"
            onChange={(next) => set(["buttonLook", "spaceAbove"], next)}
          />
          <ResponsiveSlider
            label="Space between buttons"
            unit="px"
            min={0}
            max={120}
            step={1}
            value={responsive(["buttonLook", "gap"])}
            placeholder="Default"
            onChange={(next) => set(["buttonLook", "gap"], next)}
          />
        </More>
      </div>
    </div>
  );
}

/**
 * The design's half of a background: a gradient, a photograph (and a phone crop),
 * and an overlay over whichever is there — a colour, the gradient or the photo.
 * The section's own colour sits above these in its Style tab's Background group.
 */
/** `what`: what the background is behind, in its hint — a section, or a pop-up. */
export function BackgroundPart({
  get,
  set,
  what = "section",
}: PartProps & { what?: string }) {
  const image = get(["background", "image"]) as ImageRef | null | undefined;
  const overlay = get(["background", "overlay"]) as string | undefined;

  return (
    <div className="space-y-4">
      <GradientRows get={get} set={set} />
      <Row label="Photo" hint={`Covers the whole ${what}, behind its content.`}>
        <ImageField
          label="Background photo"
          value={image ?? null}
          onChange={(next) => set(["background", "image"], next ?? undefined)}
        />
      </Row>
      {image ? (
        <>
          <Row
            label="Photo on phones"
            hint="Optional — a taller crop for narrow screens."
          >
            <ImageField
              label="Background photo on phones"
              value={
                (get(["background", "mobileImage"]) as
                  ImageRef | null | undefined) ?? null
              }
              onChange={(next) =>
                set(["background", "mobileImage"], next ?? undefined)
              }
            />
          </Row>
          <Segmented
            label="Keep in view"
            value={
              (get(["background", "position"]) as string | undefined) ??
              "center"
            }
            options={[
              { value: "top", label: "Top" },
              { value: "center", label: "Middle" },
              { value: "bottom", label: "Bottom" },
            ]}
            onChange={(next) =>
              set(
                ["background", "position"],
                next === "center" ? undefined : next,
              )
            }
          />
        </>
      ) : null}
      <Row
        label="Overlay"
        hint="A colour over the whole background — colour, gradient or photo — so text on it stays readable."
        onReset={
          overlay ? () => set(["background", "overlay"], undefined) : undefined
        }
      >
        <ColorField
          inputId="design-overlay"
          value={overlay ?? ""}
          onChange={(next) => set(["background", "overlay"], next || undefined)}
        />
      </Row>
      {overlay ? (
        <Slider
          label="Overlay opacity"
          unit="%"
          min={0}
          max={90}
          step={5}
          value={get(["background", "overlayOpacity"]) as number | undefined}
          placeholder="40"
          onChange={(next) => set(["background", "overlayOpacity"], next)}
        />
      ) : null}
    </div>
  );
}

/** A two-colour gradient: switched on with a start that reads as the brand, then tuned. */
function GradientRows({ get, set }: PartProps) {
  const gradient = get(["background", "gradient"]) as
    { from: string; to: string; angle: number } | undefined;
  const change = (key: "from" | "to" | "angle", next: unknown) =>
    // A cleared colour keeps the old one: a gradient needs both ends.
    set(["background", "gradient"], {
      ...gradient!,
      [key]: next === "" || next === undefined ? gradient![key] : next,
    });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="design-gradient" className="text-xs">
          Gradient
        </Label>
        <Switch
          id="design-gradient"
          checked={Boolean(gradient)}
          onCheckedChange={(on) =>
            set(
              ["background", "gradient"],
              on ? { from: "#ebe8e3", to: "#c9c2b8", angle: 180 } : undefined,
            )
          }
        />
      </div>
      {gradient ? (
        <>
          <Row label="From">
            <ColorField
              inputId="design-gradient-from"
              value={gradient.from}
              onChange={(next) => change("from", next)}
            />
          </Row>
          <Row label="To">
            <ColorField
              inputId="design-gradient-to"
              value={gradient.to}
              onChange={(next) => change("to", next)}
            />
          </Row>
          <Slider
            label="Direction"
            hint="0° goes upwards, 90° to the right, 180° downwards."
            unit="°"
            min={0}
            max={360}
            step={15}
            value={gradient.angle}
            placeholder="180"
            onChange={(next) => change("angle", next ?? 180)}
          />
        </>
      ) : null}
    </div>
  );
}

type Orientation =
  "original" | typeof OWN_RATIO | ImageOrientation | typeof CUSTOM_RATIO;

const ORIENTATIONS: { value: Orientation; label: string }[] = [
  { value: "original", label: "Section default" },
  { value: OWN_RATIO, label: "As uploaded" },
  { value: "portrait", label: "Portrait" },
  { value: "square", label: "Square" },
  { value: "landscape", label: "Landscape" },
  { value: CUSTOM_RATIO, label: "Custom" },
];

/** The first shape of each orientation — what picking the orientation starts on. */
const FIRST_OF: Record<ImageOrientation, ImageRatio> = {
  portrait: "portrait",
  square: "square",
  landscape: "landscape",
};

/**
 * The photographs of a section: their shape (an orientation, then a ratio — or one
 * typed in), their size in px per device, whether they fill the shape or show whole,
 * the part kept in view, and the zoom. One photo's own crop is on the photo itself,
 * in the Content tab.
 */
function ImagesPart({ get, set }: PartProps) {
  const ratio = get(["images", "ratio"]) as
    ImageRatio | typeof CUSTOM_RATIO | typeof OWN_RATIO | undefined;
  const custom = (get(["images", "custom"]) as
    { w: number; h: number } | undefined) ?? { w: 4, h: 5 };
  const orientation: Orientation =
    ratio === undefined
      ? "original"
      : ratio === CUSTOM_RATIO || ratio === OWN_RATIO
        ? ratio
        : (IMAGE_RATIOS[ratio]?.orientation ?? "original");
  const fit = get(["images", "fit"]) === "contain" ? "contain" : "cover";
  const focus =
    (get(["images", "focus"]) as ImageFocus | undefined) ?? "center";
  // The shape and its typed-in ratio in ONE write: `set` builds on the value as it was,
  // so two writes in a row would lose the first.
  const setShape = (
    nextRatio: string | undefined,
    nextCustom: { w: number; h: number } | undefined,
  ) => {
    const images: Record<string, unknown> = {
      ...((get(["images"]) as object | undefined) ?? {}),
      ratio: nextRatio,
      custom: nextCustom,
    };
    for (const key of Object.keys(images))
      if (images[key] === undefined) delete images[key];
    set(["images"], Object.keys(images).length ? images : undefined);
  };
  const setCustom = (next: { w: number; h: number }) =>
    setShape(CUSTOM_RATIO, next);
  const part = (value: string) =>
    Math.min(MAX_CUSTOM_RATIO, Math.max(1, Math.round(Number(value) || 1)));

  return (
    <div className="space-y-4">
      <Segmented
        label="Orientation"
        value={orientation}
        options={ORIENTATIONS}
        onChange={(next) => {
          if (!next || next === "original") setShape(undefined, undefined);
          else if (next === CUSTOM_RATIO) setCustom(custom);
          else if (next === OWN_RATIO) setShape(OWN_RATIO, undefined);
          else setShape(FIRST_OF[next as ImageOrientation], undefined);
        }}
      />
      <p className="text-muted-foreground -mt-2 text-[11px]">
        {orientation === "original"
          ? "The shape this section is designed with."
          : orientation === OWN_RATIO
            ? "Each photo keeps its own shape — a cropped photo, its crop's."
            : "Every photo in this section takes this shape."}
      </p>
      {orientation === "portrait" || orientation === "landscape" ? (
        <Segmented
          label="Ratio (width : height)"
          value={ratio as string}
          options={Object.entries(IMAGE_RATIOS)
            .filter(([, shape]) => shape.orientation === orientation)
            .map(([value, shape]) => ({ value, label: shape.short }))}
          onChange={(next) => {
            if (next) set(["images", "ratio"], next);
          }}
        />
      ) : null}
      {orientation === CUSTOM_RATIO ? (
        <div className="space-y-1.5">
          <span className="text-xs font-medium">Ratio (width : height)</span>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={1}
              max={MAX_CUSTOM_RATIO}
              aria-label="Width part of the ratio"
              className="h-8 w-16 text-xs"
              value={custom.w}
              onChange={(event) =>
                setCustom({ ...custom, w: part(event.target.value) })
              }
            />
            <span className="text-muted-foreground text-xs">:</span>
            <Input
              type="number"
              min={1}
              max={MAX_CUSTOM_RATIO}
              aria-label="Height part of the ratio"
              className="h-8 w-16 text-xs"
              value={custom.h}
              onChange={(event) =>
                setCustom({ ...custom, h: part(event.target.value) })
              }
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs"
              title="Turn portrait into landscape, or back"
              onClick={() => setCustom({ w: custom.h, h: custom.w })}
            >
              <RotateCwSquareIcon className="size-3.5" />
              Turn
            </Button>
          </div>
          <p className="text-muted-foreground text-[11px]">
            {custom.w === custom.h
              ? "Square."
              : custom.w > custom.h
                ? "Landscape."
                : "Portrait."}{" "}
            For example 4 : 5 is a portrait, 16 : 9 a wide landscape.
          </p>
        </div>
      ) : null}

      <ResponsiveSlider
        label="Width"
        hint="Never wider than its column. Empty: the full column."
        unit="px"
        min={MIN_IMAGE_SIZE}
        max={MAX_IMAGE_WIDTH}
        step={10}
        value={get(["images", "width"]) as Responsive<number> | undefined}
        placeholder="Full"
        onChange={(next) => set(["images", "width"], next)}
      />
      <ResponsiveSlider
        label="Height"
        hint="Replaces the shape above. Empty: the shape decides."
        unit="px"
        min={MIN_IMAGE_SIZE}
        max={MAX_IMAGE_HEIGHT}
        step={10}
        value={get(["images", "height"]) as Responsive<number> | undefined}
        placeholder="Auto"
        onChange={(next) => set(["images", "height"], next)}
      />

      <Segmented
        label="Fit"
        value={fit}
        options={[
          { value: "cover", label: "Fill the shape" },
          { value: "contain", label: "Show the whole photo" },
        ]}
        onChange={(next) =>
          set(["images", "fit"], next === "contain" ? "contain" : undefined)
        }
      />
      {fit === "cover" ? (
        <div className="space-y-1.5">
          <span className="text-xs font-medium">Keep in view</span>
          <div className="flex items-start gap-3">
            <div
              role="radiogroup"
              aria-label="Keep in view"
              className="bg-muted grid aspect-[4/3] w-24 shrink-0 grid-cols-3 grid-rows-3 gap-1 rounded-lg border p-1.5"
            >
              {IMAGE_FOCUS.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={focus === option}
                  aria-label={IMAGE_FOCUS_LABEL[option]}
                  title={IMAGE_FOCUS_LABEL[option]}
                  onClick={() =>
                    set(
                      ["images", "focus"],
                      option === "center" ? undefined : option,
                    )
                  }
                  className={cn(
                    "flex items-center justify-center rounded transition-colors",
                    focus === option
                      ? "bg-primary"
                      : "bg-background hover:bg-primary/20",
                  )}
                >
                  <span
                    className={cn(
                      "block size-1.5 rounded-full",
                      focus === option
                        ? "bg-primary-foreground"
                        : "bg-muted-foreground/40",
                    )}
                  />
                </button>
              ))}
            </div>
            <p className="text-muted-foreground text-[11px]">
              {IMAGE_FOCUS_LABEL[focus]}. When the shape trims a photo, this
              part stays in view. To choose the exact part of one photo, use
              Crop on that photo in the Content tab.
            </p>
          </div>
        </div>
      ) : null}

      {/* The photographs' corners sit with the section's own, under Border & shadow. */}
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="design-zoom" className="text-xs">
          Zoom in slightly under the pointer
        </Label>
        <Switch
          id="design-zoom"
          checked={get(["images", "zoom"]) === true}
          onCheckedChange={(on) =>
            set(["images", "zoom"], on ? true : undefined)
          }
        />
      </div>
    </div>
  );
}

/** `width` off: the section runs edge to edge with no content column to narrow. */
/** Whether Width & height has anything left to offer, once the section's Layout holds its own. */
function layoutShows(
  get: PartProps["get"],
  container: boolean,
  fromLayout: FromLayout,
): boolean {
  return (
    (container && !fromLayout.width) ||
    !fromLayout.height ||
    get(["minHeight"]) !== undefined
  );
}

function LayoutPart({
  get,
  set,
  width,
  height = true,
}: PartProps & { width: boolean; height?: boolean }) {
  const minHeight = get(["minHeight"]) as Responsive<number> | undefined;
  return (
    <div className="space-y-4">
      {width ? (
        <ResponsiveSlider
          label="Content width"
          hint="The widest the content may get. Empty uses the design’s width."
          unit="px"
          min={320}
          max={2400}
          step={10}
          value={get(["maxWidth"]) as Responsive<number> | undefined}
          placeholder="Default"
          onChange={(next) => set(["maxWidth"], next)}
        />
      ) : null}
      {height ? (
        <ResponsiveSlider
          label="Minimum height"
          unit="px"
          min={0}
          max={1600}
          step={10}
          value={minHeight}
          placeholder="Auto"
          onChange={(next) => set(["minHeight"], next)}
        />
      ) : null}
      {minHeight ? (
        <Segmented
          label="Content sits"
          value={(get(["verticalAlign"]) as string | undefined) ?? "top"}
          options={[
            { value: "top", label: "Top" },
            { value: "center", label: "Middle" },
            { value: "bottom", label: "Bottom" },
          ]}
          onChange={(next) =>
            set(["verticalAlign"], next === "top" ? undefined : next)
          }
        />
      ) : null}
    </div>
  );
}

/**
 * How the section arrives as it scrolls into view (or at page load, if it is already
 * there). The speed and the wait are offered only once an effect is chosen — with
 * none, there is nothing for them to do.
 */
function AnimationPart({ get, set }: PartProps) {
  const current = get(["animation"]) as DesignValue["animation"];
  // Unset is "Default"; an effect of `none` is the editor's own choice to have no animation.
  const effect = current ? normalizeEffect(current.effect) : null;
  const shown = effect ?? "default";
  const chosen = effect !== null && effect !== "none";
  return (
    <div className="space-y-4">
      <Row label="When it comes into view">
        <Select
          value={shown}
          onValueChange={(next) =>
            set(["animation"], next === "default" ? undefined : { ...current, effect: next as AnimationEffect })
          }
        >
          <SelectTrigger className="h-8 w-full text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default" className="text-xs">
              Default ({ANIMATIONS[DEFAULT_ANIMATION]})
            </SelectItem>
            <SelectItem value="none" className="text-xs">
              None
            </SelectItem>
            {ANIMATION_GROUPS.map((group) => (
              <SelectGroup key={group.label}>
                <SelectLabel className="text-[10px]">{group.label}</SelectLabel>
                {group.effects.map(([id, label]) => (
                  <SelectItem key={id} value={id} className="text-xs">
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </Row>
      {chosen ? (
        <>
          <Slider
            label="How long it takes"
            unit="ms"
            min={MIN_ANIMATION_MS}
            max={MAX_ANIMATION_MS}
            step={100}
            value={get(["animation", "duration"]) as number | undefined}
            placeholder={String(DEFAULT_ANIMATION_MS)}
            onChange={(next) => set(["animation", "duration"], next)}
          />
          <Slider
            label="Wait before it starts"
            hint="Give neighbouring sections different waits and they arrive one after another."
            unit="ms"
            min={0}
            max={2000}
            step={100}
            value={get(["animation", "delay"]) as number | undefined}
            placeholder="0"
            onChange={(next) => set(["animation", "delay"], next)}
          />
        </>
      ) : null}
      <p className="text-muted-foreground text-[11px]">
        {shown === "default"
          ? "Sections slide up as they come into view; the first one on a page and the header and footer stay still."
          : "It plays once, the first time it is on screen. Visitors who prefer less motion see none."}
      </p>
    </div>
  );
}

function VisibilityPart({
  get,
  set,
  visibility,
}: PartProps & { visibility?: Props["visibility"] }) {
  return (
    <div className="space-y-3">
      {DEVICES.map((device) => {
        const hidden = visibility
          ? visibility.hidden.includes(device)
          : get(["hide", device]) === true;
        return (
          <div key={device} className="flex items-center justify-between gap-3">
            <Label
              htmlFor={`design-show-${device}`}
              className="flex items-center gap-2 text-xs font-normal"
            >
              <DeviceIcon device={device} />
              Show on {DEVICE_LABELS[device].toLowerCase()}
            </Label>
            <Switch
              id={`design-show-${device}`}
              checked={!hidden}
              onCheckedChange={(show) => {
                if (!visibility)
                  return set(["hide", device], show ? undefined : true);
                const next = DEVICES.filter((other) =>
                  other === device ? !show : visibility.hidden.includes(other),
                );
                visibility.onChange(next);
              }}
            />
          </div>
        );
      })}
      <p className="text-muted-foreground text-xs">
        Hidden on one device, it still shows on the others.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- *
 * Building blocks
 * -------------------------------------------------------------------------- */

/** A group that folds away — the same card for every group of the Style tab. */
/**
 * The finer settings of a part, behind one line that names them — so a part shows what
 * is most used first. Open by itself when one of them is set: nothing set is ever out
 * of sight.
 */
function More({
  label,
  changed,
  children,
}: {
  label: string;
  changed: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(changed);
  if (!open && !changed) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-muted-foreground hover:text-foreground flex w-full items-center gap-1 text-left text-xs"
      >
        <ChevronRightIcon className="size-3.5 shrink-0" />
        <span>
          More:{" "}
          <span className="underline underline-offset-2">
            {label.toLowerCase()}
          </span>
        </span>
      </button>
    );
  }
  return <div className="space-y-4">{children}</div>;
}

export function Part({
  title,
  changed,
  defaultOpen,
  children,
}: {
  title: string;
  changed: boolean;
  defaultOpen: boolean;
  children: React.ReactNode;
}) {
  return (
    <details
      className="group rounded-md border"
      open={defaultOpen || undefined}
    >
      <summary className="flex cursor-pointer list-none items-center gap-1.5 px-3 py-2 text-xs font-medium [&::-webkit-details-marker]:hidden">
        <ChevronRightIcon className="text-muted-foreground size-3.5 transition-transform group-open:rotate-90" />
        {title}
        {changed ? (
          <span
            className="bg-primary ms-auto size-1.5 rounded-full"
            title="Changed"
            aria-label="Changed"
          />
        ) : null}
      </summary>
      <div className="border-t px-3 py-3">{children}</div>
    </details>
  );
}

function DeviceIcon({ device }: { device: Device }) {
  const Icon = DEVICE_ICONS[device];
  return (
    <Icon className="text-muted-foreground size-3.5 shrink-0" aria-hidden />
  );
}

function ResetButton({
  onReset,
  label,
}: {
  onReset: () => void;
  label: string;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      className="text-muted-foreground"
      aria-label={`Reset ${label}`}
      title="Back to default"
      onClick={onReset}
    >
      <RotateCcwIcon />
    </Button>
  );
}

export function Row({
  label,
  hint,
  onReset,
  device,
  children,
}: {
  label: string;
  hint?: string;
  onReset?: () => void;
  device?: Device;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex min-h-6 items-center gap-1.5">
        <span className="text-xs font-medium">{label}</span>
        {device ? <DeviceCycle device={device} /> : null}
        <span className="ms-auto">
          {onReset ? <ResetButton onReset={onReset} label={label} /> : null}
        </span>
      </div>
      {children}
      {hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}
    </div>
  );
}

/** The device icon beside a responsive control; clicking it moves to the next device, as in Elementor. */
function DeviceCycle({ device }: { device: Device }) {
  const { setDevice } = useEditorDevice();
  const Icon = DEVICE_ICONS[device];
  const next = DEVICES[(DEVICES.indexOf(device) + 1) % DEVICES.length]!;
  return (
    <button
      type="button"
      className="text-muted-foreground hover:text-foreground rounded p-0.5"
      title={`Editing ${DEVICE_LABELS[device].toLowerCase()} — click for ${DEVICE_LABELS[next].toLowerCase()}`}
      aria-label={`Editing ${DEVICE_LABELS[device]}. Switch to ${DEVICE_LABELS[next]}`}
      onClick={() => setDevice(next)}
    >
      <Icon className="size-3.5" />
    </button>
  );
}

/** A number with a slider beside it; empty means "default", shown as the placeholder. */
export function Slider({
  label,
  hint,
  unit,
  min,
  max,
  step,
  value,
  placeholder,
  onChange,
  device,
  inheritedNote,
}: {
  label: string;
  hint?: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  value: number | undefined;
  placeholder: string;
  onChange: (next: number | undefined) => void;
  device?: Device;
  inheritedNote?: string | null;
}) {
  const id = React.useId();
  const decimals = step < 1 ? String(step).split(".")[1]!.length : 0;
  const clamp = (raw: number) =>
    Number(Math.min(max, Math.max(min, raw)).toFixed(decimals));
  const shown =
    value ?? (Number.isFinite(Number(placeholder)) ? Number(placeholder) : min);

  return (
    <Row
      label={label}
      hint={hint}
      device={device}
      onReset={value !== undefined ? () => onChange(undefined) : undefined}
    >
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={shown}
          aria-label={label}
          onChange={(event) => onChange(clamp(Number(event.target.value)))}
          className={cn(
            "accent-primary h-1.5 min-w-0 flex-1 cursor-pointer",
            value === undefined && "opacity-40",
          )}
        />
        <div className="relative">
          <Input
            id={id}
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={value === undefined ? "" : String(value)}
            placeholder={placeholder}
            aria-label={`${label} (${unit})`}
            onChange={(event) => {
              const raw = event.target.value;
              if (raw === "") return onChange(undefined);
              const next = Number(raw);
              if (Number.isFinite(next)) onChange(clamp(next));
            }}
            className="h-8 w-20 [appearance:textfield] pe-6 text-xs [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <span className="text-muted-foreground pointer-events-none absolute inset-y-0 end-2 flex items-center text-[10px]">
            {unit}
          </span>
        </div>
      </div>
      {inheritedNote ? (
        <p className="text-muted-foreground text-[11px]">{inheritedNote}</p>
      ) : null}
    </Row>
  );
}

/** A slider whose value is per device — it edits the device chosen at the top. */
export function ResponsiveSlider({
  value,
  onChange,
  placeholder,
  ...rest
}: Omit<
  React.ComponentProps<typeof Slider>,
  "value" | "onChange" | "device" | "inheritedNote"
> & {
  value: Responsive<number> | undefined;
  onChange: (next: Responsive<number> | undefined) => void;
}) {
  const { device } = useEditorDevice();
  const from = inheritedFrom(value, device);
  const inherited = from ? resolveResponsive(value, device) : undefined;
  return (
    <Slider
      {...rest}
      device={device}
      value={value?.[device]}
      placeholder={inherited !== undefined ? String(inherited) : placeholder}
      inheritedNote={
        from
          ? `Same as ${DEVICE_LABELS[from].toLowerCase()} until changed here.`
          : null
      }
      onChange={(next) => {
        const updated = { ...value, [device]: next };
        if (next === undefined) delete updated[device];
        onChange(Object.keys(updated).length ? updated : undefined);
      }}
    />
  );
}

export function Segmented({
  label,
  hideLabel,
  value,
  options,
  onChange,
}: {
  label: string;
  hideLabel?: boolean;
  value: string;
  options: { value: string; label: string }[];
  onChange: (next: string | undefined) => void;
}) {
  const control = (
    <div
      role="radiogroup"
      aria-label={label}
      className="bg-muted inline-flex flex-wrap gap-1 rounded-lg p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() =>
            onChange(
              value === option.value && hideLabel ? undefined : option.value,
            )
          }
          className={cn(
            "rounded-md px-2.5 py-1 text-xs transition-colors",
            value === option.value
              ? "bg-background shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
  if (hideLabel) return control;
  return (
    <div className="space-y-1.5">
      <span className="text-xs font-medium">{label}</span>
      <div>{control}</div>
    </div>
  );
}

function ResponsiveChoice({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: Responsive<string> | undefined;
  options: { value: string; label: string }[];
  onChange: (next: Responsive<string> | undefined) => void;
}) {
  const { device } = useEditorDevice();
  const own = value?.[device];
  const from = inheritedFrom(value, device);
  const current = own ?? resolveResponsive(value, device) ?? "";
  const set = (next: string | undefined) => {
    const updated = { ...value, [device]: next };
    if (next === undefined) delete updated[device];
    onChange(Object.keys(updated).length ? updated : undefined);
  };
  return (
    <Row
      label={label}
      device={device}
      onReset={own !== undefined ? () => set(undefined) : undefined}
    >
      <Segmented
        label={label}
        hideLabel
        value={current}
        options={options}
        onChange={set}
      />
      {from ? (
        <p className="text-muted-foreground text-[11px]">
          Same as {DEVICE_LABELS[from].toLowerCase()} until changed here.
        </p>
      ) : !current ? (
        <p className="text-muted-foreground text-[11px]">
          Default: as the section is designed.
        </p>
      ) : null}
    </Row>
  );
}
