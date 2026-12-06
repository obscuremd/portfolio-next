import type { CollectionConfig } from "payload";
import { anyone, authenticated } from "@/access";

/**
 * Downloadable test builds: .apk / .aab / .zip / .dmg / .exe and so on.
 * Kept apart from Media so images get resized and builds never do.
 */
export const Builds: CollectionConfig = {
  slug: "builds",
  admin: {
    group: "Lab",
    useAsTitle: "label",
    defaultColumns: ["label", "version", "platform", "filesize", "updatedAt"],
    description: "Files testers can download (APK, zip, installers).",
  },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: "label", type: "text", required: true },
    {
      type: "row",
      fields: [
        { name: "version", type: "text", admin: { width: "50%" } },
        {
          name: "platform",
          type: "select",
          options: ["android", "ios", "windows", "mac", "linux", "web"].map((v) => ({ label: v, value: v })),
          admin: { width: "50%" },
        },
      ],
    },
    { name: "notes", type: "textarea" },
  ],
  upload: {
    staticDir: "builds",
  },
};
