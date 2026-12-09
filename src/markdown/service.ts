import {
  convertLexicalToMarkdown,
  convertMarkdownToLexical,
  editorConfigFactory,
} from "@payloadcms/richtext-lexical";
import type { Payload, PayloadRequest } from "payload";
import { slugify } from "@/fields";
import type { Media } from "@/payload-types";
import { type ParsedBlock, parseMarkdown } from "./parse";
import { CHEATSHEET, contentToMarkdown, frontMatter, getPath } from "./serialize";
import { type FrontMatterField, isTarget, META_KEYS, type MarkdownTarget, TARGETS } from "./targets";

/** A problem the person can fix in their file. Endpoints return its message as a 400. */
export class MarkdownError extends Error {}

export type SlotInfo = { key: string; layout: string; count: number; filled: number; section: string | null };

export type ImportResult = {
  collection: MarkdownTarget["slug"];
  id: string;
  slug: string;
  title: string;
  created: boolean;
  published: boolean;
  warnings: string[];
  slots: SlotInfo[];
  adminUrl: string;
};

type Access = { req?: PayloadRequest; overrideAccess?: boolean; context?: Record<string, unknown> };
type AnyBlock = { blockType: string; id?: string | null; [k: string]: unknown };

const editorConfigs = new WeakMap<object, ReturnType<typeof editorConfigFactory.default>>();
function editorConfig(payload: Payload) {
  let cfg = editorConfigs.get(payload.config);
  if (!cfg) {
    cfg = editorConfigFactory.default({ config: payload.config });
    editorConfigs.set(payload.config, cfg);
  }
  return cfg;
}

function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const keys = path.split(".");
  let o = obj;
  keys.slice(0, -1).forEach((k) => {
    if (!o[k] || typeof o[k] !== "object") o[k] = {};
    o = o[k] as Record<string, unknown>;
  });
  o[keys[keys.length - 1]] = value;
}

function coerce(value: unknown, field: FrontMatterField, warnings: string[]) {
  if (value === null || value === undefined) return field.kind === "list" ? [] : null;
  switch (field.kind) {
    case "list":
      if (Array.isArray(value)) return value.map(String).map((s) => s.trim()).filter(Boolean);
      return String(value).split(",").map((s) => s.trim()).filter(Boolean);
    case "boolean":
      if (typeof value === "boolean") return value;
      if (/^(true|yes|on|1)$/i.test(String(value))) return true;
      if (/^(false|no|off|0|)$/i.test(String(value))) return false;
      warnings.push(`${field.key} should be true or false, not "${value}". Left as false.`);
      return false;
    case "number": {
      const n = Number(value);
      if (Number.isFinite(n)) return n;
      warnings.push(`${field.key} should be a number, not "${value}". Ignored.`);
      return undefined;
    }
    default:
      return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).trim();
  }
}

const mediaId = (m: string | Media) => (typeof m === "object" ? m.id : m);

function slotsOf(content: AnyBlock[]): SlotInfo[] {
  return content.flatMap((b) =>
    b.blockType === "mdSection"
      ? ((b.body as AnyBlock[] | null) ?? [])
          .filter((c) => c.blockType === "mdImage")
          .map((c) => ({
            key: String(c.key),
            layout: String(c.layout ?? "single"),
            count: Number(c.count ?? 1),
            filled: ((c.images as unknown[] | null) ?? []).length,
            section: (b.heading as string | null) ?? null,
          }))
      : [],
  );
}

async function buildContent(
  payload: Payload,
  items: ReturnType<typeof parseMarkdown>["items"],
  existing: AnyBlock[],
  target: MarkdownTarget,
  warnings: string[],
) {
  const config = await editorConfig(payload);

  // Uploaded images survive a re-upload by slot id; page-builder blocks by block id.
  const kept = new Map<string, string[]>();
  const blocks = new Map<string, AnyBlock>();
  for (const b of existing) {
    if (b.blockType === "mdSection") {
      for (const c of (b.body as AnyBlock[] | null) ?? []) {
        if (c.blockType === "mdImage" && c.key) kept.set(String(c.key), ((c.images as (string | Media)[]) ?? []).map(mediaId));
      }
    } else if (b.id) blocks.set(b.id, b);
  }

  const toBlock = (b: ParsedBlock): AnyBlock => {
    switch (b.type) {
      case "text":
        return { blockType: "mdText", richText: convertMarkdownToLexical({ editorConfig: config, markdown: b.markdown }) };
      case "statement":
        return { blockType: "mdStatement", text: b.text };
      case "features":
        return { blockType: "mdFeatures", items: b.items };
      case "button":
        return { blockType: "mdButton", label: b.label, href: b.href, style: b.style, newTab: b.newTab };
      case "image":
        return {
          blockType: "mdImage",
          key: b.key,
          layout: b.layout,
          aspect: b.aspect,
          count: b.count,
          caption: b.caption,
          images: kept.get(b.key) ?? [],
        };
      case "marquee":
        return { blockType: "mdMarquee", items: b.items };
    }
  };

  const out: AnyBlock[] = [];
  for (const item of items) {
    if (item.kind === "block") {
      if (!target.blockRefs) {
        warnings.push(`#block on line ${item.line} only works in pages, so it was skipped.`);
        continue;
      }
      const found = blocks.get(item.id);
      if (found) out.push(found);
      else warnings.push(`#block on line ${item.line}: this page has no ${item.blockType ?? "block"} with id ${item.id}. Skipped.`);
      continue;
    }
    out.push({
      blockType: "mdSection",
      heading: item.heading,
      section: item.section,
      body: item.body.map(toBlock),
    });
  }

  const missing = [...kept.keys()].filter((k) => kept.get(k)!.length && !out.some((b) => slotsOf([b]).some((s) => s.key === k)));
  if (missing.length) {
    warnings.push(
      `Image slot${missing.length > 1 ? "s" : ""} ${missing.map((k) => `"${k}"`).join(", ")} had uploads but ${missing.length > 1 ? "aren't" : "isn't"} in this file any more. The images are still in Media.`,
    );
  }
  return out;
}

/**
 * Markdown -> a new or updated document. Without `publish` it saves a draft, so
 * the live site only changes once the images are in and you press Publish.
 */
export async function importMarkdown({
  payload,
  markdown,
  collection,
  id,
  publish = false,
  req,
  overrideAccess = false,
  context,
}: Access & {
  payload: Payload;
  markdown: string;
  collection?: string | null;
  id?: string | null;
  publish?: boolean;
}): Promise<ImportResult> {
  if (!markdown.trim()) throw new MarkdownError("The file is empty.");
  const parsed = parseMarkdown(markdown);
  const warnings = [...parsed.warnings];

  let slug: unknown = parsed.data.collection ?? null;
  if (!slug && typeof parsed.data.template === "string") {
    const t = await payload.find({
      collection: "templates",
      where: { slug: { equals: parsed.data.template } },
      limit: 1,
      depth: 0,
      req,
      overrideAccess,
    });
    slug = t.docs[0]?.target ?? null;
  }
  if (collection && slug && slug !== collection) {
    throw new MarkdownError(`This file says collection: ${String(slug)}, but you uploaded it to ${collection}.`);
  }
  slug = slug ?? collection;
  if (!isTarget(slug)) {
    throw new MarkdownError("Add collection: projects or collection: pages to the front matter, so the file knows where it goes.");
  }
  const target = TARGETS[slug];

  for (const key of Object.keys(parsed.data)) {
    if (!META_KEYS.includes(key) && !target.fields.some((f) => f.key === key)) {
      warnings.push(`The front matter key "${key}" isn't used by ${target.label.toLowerCase()}s, so it was ignored.`);
    }
  }

  const data: Record<string, unknown> = {};
  for (const f of target.fields) {
    if (!(f.key in parsed.data)) continue;
    const v = coerce(parsed.data[f.key], f, warnings);
    if (v !== undefined) setPath(data, f.path, v);
  }
  if (parsed.title && !("title" in parsed.data)) data.title = parsed.title;
  if (typeof data.slug === "string") {
    const clean = slugify(data.slug);
    if (clean) data.slug = clean;
    else delete data.slug;
  }

  // Find the document: by id when uploading onto one, else by slug.
  let existing: Record<string, unknown> | null = null;
  if (id) {
    existing = (await payload.findByID({ collection: slug, id, draft: true, depth: 0, req, overrideAccess })) as unknown as Record<string, unknown>;
  } else {
    const lookup = typeof data.slug === "string" ? data.slug : typeof data.title === "string" ? slugify(data.title) : "";
    if (lookup) {
      const found = await payload.find({
        collection: slug,
        where: { slug: { equals: lookup } },
        draft: true,
        limit: 1,
        depth: 0,
        req,
        overrideAccess,
      });
      existing = (found.docs[0] as unknown as Record<string, unknown> | undefined) ?? null;
    }
  }

  // A slug that belongs to a different document means the file was uploaded onto the wrong one.
  if (typeof data.slug === "string" && data.slug !== (existing?.slug ?? null)) {
    const clash = await payload.find({
      collection: slug,
      where: { and: [{ slug: { equals: data.slug } }, ...(existing ? [{ id: { not_equals: existing.id } }] : [])] },
      draft: true,
      limit: 1,
      depth: 0,
      req,
      overrideAccess,
    });
    if (clash.docs.length) {
      const other = clash.docs[0] as unknown as { title?: string };
      throw new MarkdownError(
        `slug: ${data.slug} belongs to "${other.title ?? data.slug}". Upload the file there, or change its slug to make a copy.`,
      );
    }
  }

  const content = await buildContent(
    payload,
    parsed.items,
    (getPath(existing, target.contentPath) as AnyBlock[] | undefined) ?? [],
    target,
    warnings,
  );
  setPath(data, target.contentPath, content);

  // Groups (caseStudy, meta) are merged, so keys missing from the file keep their values.
  if (existing) {
    for (const [k, v] of Object.entries(data)) {
      const old = existing[k];
      if (v && typeof v === "object" && !Array.isArray(v) && old && typeof old === "object" && !Array.isArray(old)) {
        data[k] = { ...(old as object), ...(v as object) };
      }
    }
  } else if (!data.title) {
    throw new MarkdownError("Add a title: line to the front matter (or a # Title line).");
  }

  const doc = (
    existing
      ? await payload.update({
          collection: slug,
          id: existing.id as string,
          data: data as never,
          draft: !publish,
          depth: 0,
          req,
          overrideAccess,
          context,
        })
      : await payload.create({ collection: slug, data: data as never, draft: !publish, depth: 0, req, overrideAccess, context })
  ) as unknown as Record<string, unknown>;

  return {
    collection: slug,
    id: String(doc.id),
    slug: String(doc.slug ?? ""),
    title: String(doc.title ?? ""),
    created: !existing,
    published: publish,
    warnings,
    slots: slotsOf((getPath(doc, target.contentPath) as AnyBlock[] | undefined) ?? content),
    adminUrl: `${payload.config.routes.admin}/collections/${slug}/${String(doc.id)}`,
  };
}

/** The document (its latest draft) as markdown. */
export async function exportMarkdown({
  payload,
  collection,
  id,
  req,
  overrideAccess = false,
}: Access & { payload: Payload; collection: string; id: string }) {
  if (!isTarget(collection)) throw new MarkdownError(`${collection} can't be exported as markdown.`);
  const target = TARGETS[collection];
  const doc = (await payload.findByID({ collection, id, draft: true, depth: 1, req, overrideAccess })) as unknown as Record<
    string,
    unknown
  >;
  const config = await editorConfig(payload);
  const body = contentToMarkdown(
    (getPath(doc, target.contentPath) as AnyBlock[] | undefined) ?? [],
    target,
    (data) => convertLexicalToMarkdown({ data: data as never, editorConfig: config }),
  );
  return {
    filename: `${String(doc.slug || collection)}.md`,
    markdown: `${frontMatter(doc, target)}\n\n${CHEATSHEET(target.blockRefs)}\n\n${body}\n`,
  };
}
