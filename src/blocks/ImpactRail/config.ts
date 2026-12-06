import type { Block } from "payload";
import { eyebrowField, sectionSettings } from "@/fields";

export const ImpactRailBlock: Block = {
  slug: "impactRail",
  interfaceName: "ImpactRailBlock",
  labels: { singular: "Impact / testimonials rail", plural: "Impact rails" },
  fields: [
    eyebrowField,
    { name: "heading", type: "text" },
    { name: "footnote", type: "text", admin: { description: "Accent line under the heading, e.g. *Measured on shipped products" } },
    {
      name: "items",
      type: "array",
      fields: [
        {
          name: "kind",
          type: "radio",
          defaultValue: "metric",
          options: [
            { label: "Metric", value: "metric" },
            { label: "Quote", value: "quote" },
          ],
          admin: { layout: "horizontal" },
        },
        {
          type: "row",
          fields: [
            {
              name: "value",
              type: "text",
              admin: { width: "30%", condition: (_, s) => s?.kind === "metric", description: "e.g. 60%" },
            },
            {
              name: "label",
              type: "text",
              admin: { width: "70%", condition: (_, s) => s?.kind === "metric" },
            },
          ],
        },
        { name: "quote", type: "textarea", admin: { condition: (_, s) => s?.kind === "quote" } },
        {
          type: "row",
          fields: [
            { name: "source", type: "text", admin: { width: "50%", description: "Project, or person's name" } },
            { name: "sourceDetail", type: "text", admin: { width: "50%", description: "Role / company" } },
          ],
        },
        { name: "avatar", type: "upload", relationTo: "media", admin: { condition: (_, s) => s?.kind === "quote" } },
      ],
    },
    sectionSettings,
  ],
};
