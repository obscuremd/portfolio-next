import type { Block } from "payload";
import { eyebrowField, sectionSettings } from "@/fields";

export const LogoMarqueeBlock: Block = {
  slug: "logoMarquee",
  interfaceName: "LogoMarqueeBlock",
  labels: { singular: "Logo marquee", plural: "Logo marquees" },
  fields: [
    eyebrowField,
    {
      name: "items",
      type: "array",
      minRows: 1,
      fields: [
        {
          type: "row",
          fields: [
            { name: "label", type: "text", required: true, admin: { width: "50%" } },
            { name: "href", type: "text", admin: { width: "50%" } },
          ],
        },
        {
          name: "logo",
          type: "upload",
          relationTo: "media",
          admin: { description: "Optional. Monochrome SVG/PNG works best. Falls back to the label as a wordmark." },
        },
      ],
    },
    {
      name: "speed",
      type: "number",
      defaultValue: 40,
      admin: { description: "Seconds per full loop at rest." },
    },
    sectionSettings,
  ],
};
