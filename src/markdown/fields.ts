import type { UIField } from "payload";

/** Sidebar panel on pages and projects: download / upload this document as .md, see its image slots. */
export const markdownToolsField: UIField = {
  name: "markdownTools",
  type: "ui",
  admin: {
    position: "sidebar",
    components: { Field: "/components/admin/markdown-tools#MarkdownTools" },
  },
};
