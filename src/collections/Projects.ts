import type { CollectionConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import { slugField } from "@/fields";
import { MdSectionBlock } from "@/markdown/blocks";
import { markdownToolsField } from "@/markdown/fields";
import { revalidateHooks } from "@/hooks/revalidate";
import { previewUrl } from "@/lib/preview";

export const Projects: CollectionConfig = {
  slug: "projects",
  admin: {
    group: "Site",
    useAsTitle: "title",
    defaultColumns: ["title", "client", "year", "featured", "_status"],
    components: {
      beforeList: [{ path: "/components/admin/markdown-import#MarkdownImport", clientProps: { collection: "projects" } }],
    },
    livePreview: { url: ({ data }) => previewUrl("projects", data?.slug) },
    preview: (doc) => previewUrl("projects", doc?.slug as string),
  },
  defaultSort: "order",
  access: {
    read: authenticatedOrPublished,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { drafts: { autosave: { interval: 400 } }, maxPerDoc: 20 },
  hooks: revalidateHooks,
  fields: [
    { name: "title", type: "text", required: true },
    slugField(),
    markdownToolsField,
    {
      type: "row",
      admin: { position: "sidebar" },
      fields: [
        { name: "featured", type: "checkbox", defaultValue: false },
        { name: "order", type: "number", defaultValue: 0 },
      ],
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Card",
          description: "What shows on the home page deck, the work grid and the archive.",
          fields: [
            { name: "subtitle", type: "text", admin: { description: "e.g. Smart cloud data storage" } },
            { name: "summary", type: "textarea", required: true },
            {
              type: "row",
              fields: [
                { name: "cover", type: "upload", relationTo: "media", admin: { width: "50%" } },
                {
                  name: "coverVideo",
                  type: "upload",
                  relationTo: "media",
                  admin: { width: "50%", description: "Optional loop that replaces the cover." },
                },
              ],
            },
            { name: "tags", type: "text", hasMany: true },
            {
              type: "row",
              fields: [
                { name: "client", type: "text", admin: { width: "25%" } },
                { name: "role", type: "text", admin: { width: "25%" } },
                { name: "year", type: "text", admin: { width: "25%" } },
                { name: "timeframe", type: "text", admin: { width: "25%" } },
              ],
            },
            { name: "liveUrl", type: "text", label: "Live site URL" },
          ],
        },
        {
          label: "Case study",
          description:
            "Written as markdown: download it from the sidebar, edit it, upload it back. Each #image becomes an image slot here.",
          fields: [
            {
              name: "caseStudy",
              type: "group",
              admin: { hideGutter: true },
              fields: [
                {
                  name: "enabled",
                  type: "checkbox",
                  defaultValue: false,
                  admin: { description: "Off: the card links to the live site instead of /work/<slug>." },
                },
                { name: "content", type: "blocks", blocks: [MdSectionBlock] },
              ],
            },
          ],
        },
      ],
    },
  ],
};
