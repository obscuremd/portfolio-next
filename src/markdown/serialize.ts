import { stringify } from "yaml";
import type { Media, MdSectionBlock } from "@/payload-types";
import { formatAttrs } from "./syntax";
import type { FrontMatterField, MarkdownTarget } from "./targets";

/**
 * CMS document -> markdown, the exact reverse of parse.ts, so a file can be
 * downloaded, edited and uploaded again without losing anything.
 */

type Lexical = NonNullable<Extract<NonNullable<MdSectionBlock["body"]>[number], { blockType: "mdText" }>["richText"]>;
type AnyBlock = { blockType: string; id?: string | null; blockName?: string | null; [k: string]: unknown };

export const CHEATSHEET = (blockRefs: boolean) =>
  [
    "<!--",
    "  ## Heading {theme=dark}      new section (theme=light|dark, spacing=compact|none, anchor=name)",
    "  > A big line                 statement",
    "  ### Card title               feature card: the text under it is the card; --- ends the cards",
    "  #button [Label](https://…)   style=solid|outline|text, add new-tab to open in a new tab",
    "  #image id=name layout=single|full|row|grid|carousel|scroll count=4 aspect=16/9 caption=\"…\"",
    "  #marquee items=\"One, Two, Three\"",
    ...(blockRefs ? ["  #block id=… type=…           a page-builder block; move or delete the line, don't edit it"] : []),
    "  Each #image becomes an upload slot in the CMS. Keep its id to keep its images.",
    "  Everything else is normal markdown. Comments like this one are ignored.",
    "-->",
  ].join("\n");

export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);
}

function frontMatterValue(value: unknown, kind: FrontMatterField["kind"]) {
  if (kind === "list") return Array.isArray(value) ? value.map(String) : [];
  if (kind === "boolean") return Boolean(value);
  if (kind === "number") return typeof value === "number" ? value : 0;
  return typeof value === "string" ? value : "";
}

export function frontMatter(doc: unknown, target: MarkdownTarget, extra: Record<string, unknown> = {}) {
  const fm: Record<string, unknown> = { collection: target.slug, ...extra };
  for (const f of target.fields) fm[f.key] = frontMatterValue(getPath(doc, f.path), f.kind);
  return `---\n${stringify(fm, { lineWidth: 0 })}---`;
}

const fileName = (m: string | Media) => (typeof m === "object" ? m.filename || m.alt || m.id : m);

function blockToMarkdown(block: AnyBlock, toMarkdown: (data: Lexical) => string): string {
  switch (block.blockType) {
    case "mdText":
      return block.richText ? toMarkdown(block.richText as Lexical).trim() : "";
    case "mdStatement":
      return String(block.text ?? "")
        .split(/\n\s*\n/)
        .map((p) => `> ${p.replace(/\s*\n\s*/g, " ").trim()}`)
        .join("\n>\n");
    case "mdFeatures": {
      const items = (block.items as { title: string; body?: string | null }[] | null) ?? [];
      return items.map((i) => [`### ${i.title}`, i.body?.trim()].filter(Boolean).join("\n\n")).join("\n\n");
    }
    case "mdButton": {
      const attrs = formatAttrs({
        style: block.style && block.style !== "solid" ? String(block.style) : undefined,
        "new-tab": Boolean(block.newTab),
      });
      return `#button [${block.label}](${block.href})${attrs ? ` ${attrs}` : ""}`;
    }
    case "mdImage": {
      const layout = String(block.layout ?? "single");
      const images = (block.images as (string | Media)[] | null) ?? [];
      const line = `#image ${formatAttrs({
        id: String(block.key),
        layout,
        count: layout === "single" || layout === "full" ? undefined : Number(block.count ?? 1),
        aspect: block.aspect && block.aspect !== "auto" ? String(block.aspect) : undefined,
        caption: block.caption ? String(block.caption) : undefined,
      })}`;
      return images.length ? `${line}\n<!-- ${images.length} uploaded: ${images.map(fileName).join(", ")} -->` : line;
    }
    case "mdMarquee":
      return `#marquee ${formatAttrs({ items: ((block.items as string[] | null) ?? []).join(", ") })}`;
    default:
      return "";
  }
}

function sectionToMarkdown(section: MdSectionBlock, needsHeading: boolean, toMarkdown: (data: Lexical) => string) {
  const s = section.section ?? {};
  const attrs = formatAttrs({
    theme: s.theme === "dark" ? "dark" : undefined,
    spacing: s.spacing && s.spacing !== "default" ? s.spacing : undefined,
    anchor: s.anchor || undefined,
  });
  const parts: string[] = [];
  if (section.heading || attrs || needsHeading) {
    parts.push(["##", section.heading ?? "", attrs ? `{${attrs}}` : ""].filter(Boolean).join(" "));
  }
  const body = (section.body ?? []) as AnyBlock[];
  body.forEach((block, i) => {
    const md = blockToMarkdown(block, toMarkdown);
    if (md) parts.push(md);
    // Plain text after feature cards needs a rule, or it would read back as the last card's body.
    if (block.blockType === "mdFeatures" && body[i + 1]?.blockType === "mdText") parts.push("---");
  });
  return parts.join("\n\n");
}

function blockLabel(block: AnyBlock) {
  const named = block.blockName || (block.heading as string) || (block.eyebrow as string) || (block.title as string);
  return named ? ` <!-- ${String(named).replace(/--/g, "–")} -->` : "";
}

/** Sections (and, for pages, #block placeholders) -> the markdown body. */
export function contentToMarkdown(
  content: AnyBlock[],
  target: MarkdownTarget,
  toMarkdown: (data: Lexical) => string,
) {
  const chunks: string[] = [];
  let previous: string | null = null;
  for (const block of content) {
    if (block.blockType === "mdSection") {
      chunks.push(sectionToMarkdown(block as unknown as MdSectionBlock, previous === "mdSection", toMarkdown));
    } else if (target.blockRefs && block.id) {
      chunks.push(`#block ${formatAttrs({ id: block.id, type: block.blockType })}${blockLabel(block)}`);
    }
    previous = block.blockType;
  }
  return chunks.filter(Boolean).join("\n\n");
}
