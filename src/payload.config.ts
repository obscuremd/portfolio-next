import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { cloudStoragePlugin } from "@payloadcms/plugin-cloud-storage";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path from "path";
import { buildConfig } from "payload";
import sharp from "sharp";
import { fileURLToPath } from "url";

import { Builds } from "./collections/Builds";
import { Experience } from "./collections/Experience";
import { Lab } from "./collections/Lab";
import { Media } from "./collections/Media";
import { Pages } from "./collections/Pages";
import { Projects } from "./collections/Projects";
import { Templates } from "./collections/Templates";
import { Users } from "./collections/Users";
import { Settings } from "./globals/Settings";
import { cloudinaryAdapter, cloudinaryConfigured } from "./lib/storage/cloudinary";
import { markdownEndpoints } from "./markdown/endpoints";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Fail with a clear message instead of a driver error when the database isn't configured (e.g. on Vercel).
const mongoURL = process.env.MONGODB_URI;
if (!mongoURL) {
  throw new Error("MONGODB_URI is not set. Add it to .env locally, and to the project's Environment Variables on Vercel.");
}

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: " · Portfolio CMS" },
    livePreview: {
      breakpoints: [
        { label: "Mobile", name: "mobile", width: 390, height: 844 },
        { label: "Tablet", name: "tablet", width: 834, height: 1112 },
        { label: "Desktop", name: "desktop", width: 1440, height: 900 },
      ],
    },
  },
  collections: [Pages, Projects, Templates, Experience, Lab, Builds, Media, Users],
  globals: [Settings],
  endpoints: markdownEndpoints,
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  db: mongooseAdapter({ url: mongoURL }),
  sharp,
  plugins: [
    // Uploads go to Cloudinary whenever its keys are set (always on Vercel, which has no disk).
    // Without them, files stay in ./media and ./builds for local work.
    cloudStoragePlugin({
      enabled: cloudinaryConfigured(),
      collections: {
        media: { adapter: cloudinaryAdapter(), prefix: "portfolio/media", disablePayloadAccessControl: true },
        builds: { adapter: cloudinaryAdapter(), prefix: "portfolio/builds", disablePayloadAccessControl: true },
      },
    }),
  ],
});
