import type { Block } from "payload";
import { eyebrowField, sectionSettings } from "@/fields";

export const PageHeaderBlock: Block = {
  slug: "pageHeader",
  interfaceName: "PageHeaderBlock",
  labels: { singular: "Page header", plural: "Page headers" },
  fields: [
    eyebrowField,
    { name: "title", type: "text", required: true },
    { name: "intro", type: "textarea" },
    { name: "showArrow", type: "checkbox", defaultValue: true, label: "Show ↓ after the title" },
    sectionSettings,
  ],
};
