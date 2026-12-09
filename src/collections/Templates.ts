import type { CollectionConfig } from "payload";
import { authenticated } from "@/access";
import { slugField } from "@/fields";

/**
 * Markdown starting points. Download one, fill it in, then upload it from the
 * Projects or Pages list ("Import .md") to create the document. The file's
 * `collection:` line says where it goes; its #image lines become image slots.
 */
export const Templates: CollectionConfig = {
  slug: "templates",
  admin: {
    group: "Site",
    useAsTitle: "name",
    defaultColumns: ["name", "target", "updatedAt"],
    description: "Markdown templates for pages and case studies. Download, edit, then import from the Projects or Pages list.",
  },
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: "name", type: "text", required: true },
    slugField("name"),
    {
      name: "target",
      type: "select",
      required: true,
      defaultValue: "projects",
      options: [
        { label: "Project (case study)", value: "projects" },
        { label: "Page", value: "pages" },
      ],
      admin: { position: "sidebar", description: "What a file made from this template creates." },
    },
    {
      name: "templateTools",
      type: "ui",
      admin: { position: "sidebar", components: { Field: "/components/admin/template-tools#TemplateTools" } },
    },
    { name: "description", type: "textarea" },
    {
      name: "markdown",
      type: "code",
      required: true,
      admin: {
        language: "markdown",
        description: "The .md people download. Comments (<!-- … -->) are ignored on import, so use them for instructions.",
      },
    },
  ],
};
