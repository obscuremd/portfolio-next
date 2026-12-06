import type { CollectionConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import { slugField } from "@/fields";
import { revalidateHooks } from "@/hooks/revalidate";
import { previewUrl } from "@/lib/preview";

const statementAndBody = (name: string, label: string) => ({
  name,
  label,
  type: "group" as const,
  fields: [
    { name: "statement", type: "textarea" as const, admin: { description: "One big line, shown left." } },
    { name: "body", type: "textarea" as const },
  ],
});

export const Projects: CollectionConfig = {
  slug: "projects",
  admin: {
    group: "Site",
    useAsTitle: "title",
    defaultColumns: ["title", "client", "year", "featured", "_status"],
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
                statementAndBody("overview", "Overview"),
                {
                  name: "features",
                  type: "array",
                  labels: { singular: "Feature", plural: "Key features" },
                  fields: [
                    { name: "title", type: "text", required: true },
                    { name: "body", type: "textarea" },
                  ],
                },
                { name: "stack", type: "text", hasMany: true, admin: { description: "Tech stack, one per entry." } },
                statementAndBody("challenge", "The challenge"),
                statementAndBody("outcome", "Outcome"),
                { name: "gallery", type: "upload", relationTo: "media", hasMany: true },
              ],
            },
          ],
        },
      ],
    },
  ],
};
