import type { Block } from "payload";
import { eyebrowField, sectionSettings } from "@/fields";

export const ServicesBlock: Block = {
  slug: "services",
  interfaceName: "ServicesBlock",
  labels: { singular: "Services", plural: "Services" },
  fields: [
    eyebrowField,
    { name: "heading", type: "text" },
    { name: "intro", type: "textarea" },
    {
      name: "items",
      type: "array",
      maxRows: 4,
      fields: [
        {
          type: "row",
          fields: [
            { name: "title", type: "text", required: true, admin: { width: "50%" } },
            { name: "tool", type: "text", admin: { width: "50%", description: "e.g. Next.js & React" } },
          ],
        },
        { name: "body", type: "textarea" },
        {
          name: "icon",
          type: "select",
          options: [
            { label: "3D pen tool (design)", value: "design" },
            { label: "3D code brackets (engineering)", value: "code" },
            { label: "3D game controller (games)", value: "game" },
          ],
          admin: { description: "Real-time 3D icon. Shown when no media is set." },
        },
        {
          name: "media",
          type: "upload",
          relationTo: "media",
          admin: { description: "Looping video or image. Video plays on hover." },
        },
        { name: "href", type: "text" },
      ],
    },
    sectionSettings,
  ],
};
