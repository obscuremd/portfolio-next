/**
 * Which collections speak markdown, and how front matter keys map onto their
 * fields. Plain data so the admin tools can import it too.
 */

export type FrontMatterField = {
  key: string;
  /** Dot path into the document, e.g. "meta.title". */
  path: string;
  kind: "string" | "text" | "number" | "boolean" | "list";
};

export type MarkdownTarget = {
  slug: "projects" | "pages";
  label: string;
  /** Where the sections live in the document. */
  contentPath: string;
  /** Pages mix markdown sections with page-builder blocks; #block lines keep those in place. */
  blockRefs: boolean;
  fields: FrontMatterField[];
};

export const TARGETS: Record<MarkdownTarget["slug"], MarkdownTarget> = {
  projects: {
    slug: "projects",
    label: "Project",
    contentPath: "caseStudy.content",
    blockRefs: false,
    fields: [
      { key: "title", path: "title", kind: "string" },
      { key: "slug", path: "slug", kind: "string" },
      { key: "subtitle", path: "subtitle", kind: "string" },
      { key: "summary", path: "summary", kind: "text" },
      { key: "client", path: "client", kind: "string" },
      { key: "role", path: "role", kind: "string" },
      { key: "year", path: "year", kind: "string" },
      { key: "timeframe", path: "timeframe", kind: "string" },
      { key: "liveUrl", path: "liveUrl", kind: "string" },
      { key: "tags", path: "tags", kind: "list" },
      { key: "featured", path: "featured", kind: "boolean" },
      { key: "order", path: "order", kind: "number" },
      { key: "caseStudy", path: "caseStudy.enabled", kind: "boolean" },
    ],
  },
  pages: {
    slug: "pages",
    label: "Page",
    contentPath: "layout",
    blockRefs: true,
    fields: [
      { key: "title", path: "title", kind: "string" },
      { key: "slug", path: "slug", kind: "string" },
      { key: "metaTitle", path: "meta.title", kind: "string" },
      { key: "metaDescription", path: "meta.description", kind: "text" },
    ],
  },
};

export const isTarget = (slug: unknown): slug is MarkdownTarget["slug"] =>
  typeof slug === "string" && Object.hasOwn(TARGETS, slug);

/** Keys every file may carry besides the target's own fields. */
export const META_KEYS = ["collection", "template"];
