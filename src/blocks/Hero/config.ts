import type { Block } from "payload";
import { eyebrowField, linkField, sectionSettings } from "@/fields";

export const HeroBlock: Block = {
  slug: "hero",
  interfaceName: "HeroBlock",
  labels: { singular: "Hero", plural: "Heroes" },
  fields: [
    eyebrowField,
    {
      name: "headline",
      type: "textarea",
      required: true,
      admin: { description: "Each line break becomes its own animated line." },
    },
    { name: "intro", type: "textarea" },
    {
      type: "row",
      fields: [linkField("primaryCta", "Primary button"), linkField("secondaryCta", "Secondary button")],
    },
    {
      name: "visual",
      type: "group",
      fields: [
        {
          name: "kind",
          type: "select",
          defaultValue: "procedural",
          options: [
            { label: "Procedural 3D (no asset needed)", value: "procedural" },
            { label: "3D model (.glb)", value: "model" },
            { label: "Image", value: "image" },
            { label: "Video", value: "video" },
            { label: "None", value: "none" },
          ],
        },
        {
          name: "media",
          type: "upload",
          relationTo: "media",
          admin: {
            condition: (_, sibling) => ["model", "image", "video"].includes(sibling?.kind),
            description: "A .glb for 3D model, otherwise an image or video.",
          },
        },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "footnoteLeft", type: "text", defaultValue: "Scroll for more", admin: { width: "50%" } },
        {
          name: "showClock",
          type: "checkbox",
          defaultValue: true,
          label: "Show live local time bottom-right",
          admin: { width: "50%" },
        },
      ],
    },
    sectionSettings,
  ],
};
