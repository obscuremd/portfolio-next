import type { CollectionConfig } from "payload";
import { anyone, authenticated } from "@/access";
import { revalidateHooks } from "@/hooks/revalidate";

export const Experience: CollectionConfig = {
  slug: "experience",
  labels: { singular: "Experience", plural: "Experience" },
  admin: {
    group: "Site",
    useAsTitle: "company",
    defaultColumns: ["company", "role", "period", "order"],
  },
  defaultSort: "order",
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: revalidateHooks,
  fields: [
    {
      type: "row",
      fields: [
        { name: "company", type: "text", required: true, admin: { width: "50%" } },
        { name: "role", type: "text", required: true, admin: { width: "50%" } },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "period", type: "text", required: true, admin: { width: "40%", description: "e.g. Feb 2025 – Present" } },
        { name: "location", type: "text", admin: { width: "40%" } },
        { name: "order", type: "number", defaultValue: 0, admin: { width: "20%" } },
      ],
    },
    {
      name: "highlights",
      type: "array",
      fields: [{ name: "text", type: "textarea", required: true }],
    },
  ],
};
