import type { Block } from "payload";
import { eyebrowField, sectionSettings } from "@/fields";

export const ContentBlock: Block = {
  slug: "content",
  interfaceName: "ContentBlock",
  labels: { singular: "Text", plural: "Text" },
  fields: [
    eyebrowField,
    {
      name: "layout",
      type: "select",
      defaultValue: "split",
      options: [
        { label: "Statement left, text right", value: "split" },
        { label: "Single column", value: "single" },
      ],
    },
    {
      name: "statement",
      type: "textarea",
      admin: { condition: (_, s) => s?.layout === "split", description: "Large line on the left." },
    },
    { name: "richText", type: "richText" },
    sectionSettings,
  ],
};
