import type { CollectionConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import { pageBlocks } from "@/blocks";
import { slugField } from "@/fields";
import { markdownToolsField } from "@/markdown/fields";
import { revalidateHooks } from "@/hooks/revalidate";
import { previewUrl } from "@/lib/preview";

/**
 * The page builder. A page is an ordered stack of blocks; editors add,
 * reorder and restyle sections and watch the result in Live Preview.
 * The page with slug "home" is served at "/".
 */
export const Pages: CollectionConfig = {
  slug: "pages",
  admin: {
    group: "Site",
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "_status", "updatedAt"],
    components: { beforeList: [{ path: "/components/admin/markdown-import#MarkdownImport", clientProps: { collection: "pages" } }] },
    livePreview: { url: ({ data }) => previewUrl("pages", data?.slug) },
    preview: (doc) => previewUrl("pages", doc?.slug as string),
  },
  access: {
    read: authenticatedOrPublished,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: {
    drafts: { autosave: { interval: 400 }, schedulePublish: true },
    maxPerDoc: 30,
  },
  hooks: revalidateHooks,
  fields: [
    { name: "title", type: "text", required: true },
    slugField(),
    markdownToolsField,
    {
      type: "tabs",
      tabs: [
        {
          label: "Layout",
          fields: [{ name: "layout", type: "blocks", blocks: pageBlocks, required: true }],
        },
        {
          label: "SEO",
          fields: [
            {
              name: "meta",
              type: "group",
              fields: [
                { name: "title", type: "text" },
                { name: "description", type: "textarea" },
                { name: "image", type: "upload", relationTo: "media" },
              ],
            },
          ],
        },
      ],
    },
  ],
};
