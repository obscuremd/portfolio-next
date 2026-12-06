import type { Block } from "payload";
import { sectionSettings } from "@/fields";

export const MediaBlock: Block = {
  slug: "mediaBlock",
  interfaceName: "MediaBlock",
  labels: { singular: "Media", plural: "Media" },
  fields: [
    { name: "media", type: "upload", relationTo: "media", required: true },
    { name: "caption", type: "text" },
    {
      type: "row",
      fields: [
        {
          name: "width",
          type: "select",
          defaultValue: "contained",
          options: [
            { label: "Contained", value: "contained" },
            { label: "Full bleed", value: "full" },
          ],
          admin: { width: "50%" },
        },
        { name: "parallax", type: "checkbox", defaultValue: true, admin: { width: "50%" } },
      ],
    },
    sectionSettings,
  ],
};
