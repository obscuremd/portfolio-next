import type { Block } from "payload";
import { eyebrowField, linkField, sectionSettings } from "@/fields";

export const AboutBentoBlock: Block = {
  slug: "aboutBento",
  interfaceName: "AboutBentoBlock",
  labels: { singular: "About bento", plural: "About bentos" },
  fields: [
    eyebrowField,
    {
      name: "stats",
      type: "array",
      maxRows: 3,
      fields: [
        {
          type: "row",
          fields: [
            { name: "value", type: "text", required: true, admin: { width: "30%", description: "e.g. 3+" } },
            { name: "label", type: "text", required: true, admin: { width: "70%" } },
          ],
        },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "currentlyLabel", type: "text", defaultValue: "Currently", admin: { width: "30%" } },
        { name: "currentlyText", type: "text", admin: { width: "70%" } },
      ],
    },
    { name: "currentlyMedia", type: "upload", relationTo: "media" },
    { name: "portrait", type: "upload", relationTo: "media" },
    { name: "bioHeading", type: "text" },
    {
      name: "bio",
      type: "textarea",
      admin: { description: "Leave empty to use the bio from Site settings." },
    },
    linkField("cta", "Bio link"),
    {
      type: "row",
      fields: [
        { name: "showStudies", type: "checkbox", defaultValue: true, admin: { width: "50%" } },
        { name: "showToolbox", type: "checkbox", defaultValue: true, admin: { width: "50%" } },
      ],
    },
    sectionSettings,
  ],
};
