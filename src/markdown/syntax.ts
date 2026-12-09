/**
 * The markdown dialect shared by the parser, the serializer, the CMS blocks
 * and the admin tools. Plain data only, so client components can import it.
 */

export const IMAGE_LAYOUTS = [
  { value: "single", label: "Single image", count: 1 },
  { value: "full", label: "Full width, edge to edge", count: 1 },
  { value: "row", label: "Row", count: 3 },
  { value: "grid", label: "Grid", count: 6 },
  { value: "carousel", label: "Carousel", count: 4 },
  { value: "scroll", label: "Horizontal scroll (pinned)", count: 5 },
] as const;
export type ImageLayout = (typeof IMAGE_LAYOUTS)[number]["value"];

export const ASPECTS = [
  { value: "auto", label: "Auto" },
  { value: "16/9", label: "16:9" },
  { value: "16/10", label: "16:10" },
  { value: "21/9", label: "21:9" },
  { value: "4/3", label: "4:3" },
  { value: "1/1", label: "1:1" },
  { value: "4/5", label: "4:5" },
  { value: "3/4", label: "3:4" },
  { value: "9/16", label: "9:16" },
] as const;
export type Aspect = (typeof ASPECTS)[number]["value"];

export const BUTTON_STYLES = [
  { value: "solid", label: "Solid" },
  { value: "outline", label: "Outline" },
  { value: "text", label: "Text link" },
] as const;
export type ButtonStyle = (typeof BUTTON_STYLES)[number]["value"];

/** `#name` lines the parser understands. Anything else starting with # stays text. */
export const TAGS = ["button", "image", "marquee", "block"] as const;
export type TagName = (typeof TAGS)[number];

const LAYOUT_ALIASES: Record<string, ImageLayout> = {
  single: "single",
  one: "single",
  full: "full",
  wide: "full",
  bleed: "full",
  row: "row",
  strip: "row",
  grid: "grid",
  gallery: "grid",
  carousel: "carousel",
  slider: "carousel",
  slideshow: "carousel",
  scroll: "scroll",
  horizontal: "scroll",
};
export const layoutFrom = (value: string) => LAYOUT_ALIASES[value.trim().toLowerCase()];

const STYLE_ALIASES: Record<string, ButtonStyle> = {
  solid: "solid",
  primary: "solid",
  filled: "solid",
  outline: "outline",
  secondary: "outline",
  ghost: "outline",
  text: "text",
  link: "text",
  plain: "text",
};
export const buttonStyleFrom = (value: string) => STYLE_ALIASES[value.trim().toLowerCase()];

export function aspectFrom(value: string): Aspect | undefined {
  const v = value.trim().replace(":", "/").replace(/\s+/g, "");
  return ASPECTS.find((a) => a.value === v)?.value;
}

export const defaultCount = (layout: ImageLayout) => IMAGE_LAYOUTS.find((l) => l.value === layout)?.count ?? 1;

/** Slot ids: lowercase words joined by dashes, so they survive editing and URLs. */
export const slotId = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

export type Attrs = Record<string, string | true>;

/**
 * Attributes after a tag or heading: key="quoted value", key='single', key=bare,
 * or a bare word (a flag, stored as true). Keys are case-insensitive.
 */
export function parseAttrs(input: string): Attrs {
  const attrs: Attrs = {};
  const re = /([A-Za-z][\w-]*)(?:\s*=\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^\s"']+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input))) {
    const key = m[1].toLowerCase();
    const raw = m[2] ?? m[3] ?? m[4];
    attrs[key] = raw === undefined ? true : raw.replace(/\\(["'\\])/g, "$1");
  }
  return attrs;
}

/** The reverse: { id: "a b", count: 3, newTab: true } -> id="a b" count=3 new-tab */
export function formatAttrs(attrs: Record<string, string | number | boolean | null | undefined>) {
  const out: string[] = [];
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === "" || v === false) continue;
    if (v === true) out.push(k);
    else if (typeof v === "number") out.push(`${k}=${v}`);
    else out.push(/^[\w./:-]+$/.test(v) ? `${k}=${v}` : `${k}="${v.replace(/(["\\])/g, "\\$1")}"`);
  }
  return out.join(" ");
}
