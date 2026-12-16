import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/* Content and images are local (src/content, public/work), so there's no remote media to allow. */
const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(dirname),
    rules: {
      "*.css": {
        // Tailwind runs on our own CSS only, never on CSS from node_modules.
        condition: { not: "foreign" },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
