import type { Block } from "payload";
import { eyebrowField, sectionSettings } from "@/fields";

export const GalleryGridBlock: Block = {
  slug: "galleryGrid",
  interfaceName: "GalleryGridBlock",
  labels: { singular: "Gallery (parallax columns)", plural: "Galleries" },
  fields: [
    eyebrowField,
    { name: "heading", type: "text" },
    {
      name: "images",
      type: "upload",
      relationTo: "media",
      hasMany: true,
    },
    sectionSettings,
  ],
};
