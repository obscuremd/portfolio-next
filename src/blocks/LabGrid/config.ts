import type { Block } from "payload";
import { eyebrowField, linkField, sectionSettings } from "@/fields";

export const LabGridBlock: Block = {
  slug: "labGrid",
  interfaceName: "LabGridBlock",
  labels: { singular: "Lab grid (games & apps)", plural: "Lab grids" },
  fields: [
    eyebrowField,
    { name: "heading", type: "text" },
    { name: "intro", type: "textarea" },
    {
      type: "row",
      fields: [
        {
          name: "kind",
          type: "select",
          defaultValue: "all",
          options: [
            { label: "Everything", value: "all" },
            { label: "Games", value: "game" },
            { label: "Apps", value: "app" },
            { label: "Experiments", value: "experiment" },
          ],
          admin: { width: "50%" },
        },
        { name: "limit", type: "number", defaultValue: 6, admin: { width: "50%" } },
      ],
    },
    linkField("cta", "Button"),
    sectionSettings,
  ],
};
