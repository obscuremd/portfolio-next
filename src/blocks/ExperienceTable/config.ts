import type { Block } from "payload";
import { eyebrowField, sectionSettings } from "@/fields";

export const ExperienceTableBlock: Block = {
  slug: "experienceTable",
  interfaceName: "ExperienceTableBlock",
  labels: { singular: "Experience table", plural: "Experience tables" },
  fields: [
    eyebrowField,
    { name: "heading", type: "text" },
    { name: "footnote", type: "text" },
    {
      name: "includeStudies",
      type: "checkbox",
      defaultValue: true,
      admin: { description: "Append the studies from Site settings as muted rows." },
    },
    sectionSettings,
  ],
};
