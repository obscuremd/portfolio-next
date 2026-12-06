import type { Block } from "payload";
import { eyebrowField, linkField, sectionSettings } from "@/fields";

export const BigCtaBlock: Block = {
  slug: "bigCta",
  interfaceName: "BigCtaBlock",
  labels: { singular: "Big call to action", plural: "Big calls to action" },
  fields: [
    eyebrowField,
    {
      name: "headline",
      type: "textarea",
      required: true,
      admin: { description: "Giant type. Use a line break to split it in two." },
    },
    { name: "body", type: "textarea" },
    {
      type: "row",
      fields: [linkField("primaryCta", "Primary button"), linkField("secondaryCta", "Secondary button")],
    },
    sectionSettings,
  ],
};
