import type { CollectionConfig } from "payload";
import { anyone, authenticated } from "@/access";
import { revalidateHooks } from "@/hooks/revalidate";

/** Images, videos and .glb 3D models used across the site. */
export const Media: CollectionConfig = {
  slug: "media",
  admin: { group: "Assets", description: "Images, videos and .glb 3D models." },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: revalidateHooks,
  fields: [
    { name: "alt", type: "text", required: true },
    { name: "caption", type: "text" },
  ],
  upload: {
    staticDir: "media",
    mimeTypes: ["image/*", "video/*", "model/gltf-binary", "model/gltf+json", "application/octet-stream"],
    focalPoint: true,
    imageSizes: [
      { name: "thumb", width: 480 },
      { name: "card", width: 1200 },
      { name: "wide", width: 2400 },
    ],
    adminThumbnail: "thumb",
  },
};
