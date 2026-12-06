import type { Block } from "payload";
import { eyebrowField, linkField, sectionSettings } from "@/fields";

export const FeaturedWorkBlock: Block = {
  slug: "featuredWork",
  interfaceName: "FeaturedWorkBlock",
  labels: { singular: "Featured work (stacked cards)", plural: "Featured work" },
  fields: [
    eyebrowField,
    { name: "heading", type: "text" },
    linkField("cta", "Button"),
    {
      name: "projects",
      type: "relationship",
      relationTo: "projects",
      hasMany: true,
      admin: { description: "Pick and order the cards. Leave empty to use every project marked Featured." },
    },
    sectionSettings,
  ],
};
