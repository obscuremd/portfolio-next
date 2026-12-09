import type { Adapter } from "@payloadcms/plugin-cloud-storage/types";
import { v2 as cloudinary, type UploadApiOptions } from "cloudinary";

/**
 * Payload storage adapter for Cloudinary. Vercel has no persistent disk, so
 * uploads (and every generated image size) go to Cloudinary and their URLs
 * point straight at its CDN.
 *
 * A file at "<prefix>/<filename>" maps to a Cloudinary public id:
 * images and video drop the extension (Cloudinary keeps it as the format),
 * anything else (.glb, .apk, .zip) is stored as a "raw" file with it.
 */

const IMAGE = /\.(jpe?g|png|gif|webp|avif|bmp|tiff?|svg|ico|heic|heif)$/i;
const VIDEO = /\.(mp4|webm|mov|m4v|ogv|mkv|avi|mp3|wav|ogg|m4a|aac|flac)$/i;

type ResourceType = "image" | "video" | "raw";

let configured = false;
function client() {
  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

export const cloudinaryConfigured = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

export function locate(path: string): { publicId: string; resourceType: ResourceType; format?: string } {
  const clean = path.replace(/^\/+/, "");
  const resourceType: ResourceType = IMAGE.test(clean) ? "image" : VIDEO.test(clean) ? "video" : "raw";
  if (resourceType === "raw") return { publicId: clean, resourceType };
  const dot = clean.lastIndexOf(".");
  return { publicId: clean.slice(0, dot), resourceType, format: clean.slice(dot + 1).toLowerCase() };
}

export function cloudinaryURL(path: string) {
  const { publicId, resourceType, format } = locate(path);
  return client().url(publicId, { resource_type: resourceType, type: "upload", format, secure: true });
}

const join = (prefix: string | undefined, filename: string) => [prefix, filename].filter(Boolean).join("/");

export const cloudinaryAdapter =
  (): Adapter =>
  ({ prefix }) => ({
    name: "cloudinary",

    generateURL: ({ filename, prefix: docPrefix }) => cloudinaryURL(join(docPrefix ?? prefix, filename)),

    handleUpload: async ({ file, storageFilePath }) => {
      const { publicId, resourceType } = locate(storageFilePath);
      const options: UploadApiOptions = {
        public_id: publicId,
        resource_type: resourceType,
        overwrite: true,
        invalidate: true,
        unique_filename: false,
        use_filename: false,
      };
      await new Promise<void>((resolve, reject) => {
        client()
          .uploader.upload_stream(options, (error) => (error ? reject(error) : resolve()))
          .end(file.buffer);
      });
    },

    handleDelete: async ({ storageFilePath }) => {
      const { publicId, resourceType } = locate(storageFilePath);
      await client().uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
    },

    // Only used when a file is requested through /api/<collection>/file/<name>.
    staticHandler: async (_req, { params }) => {
      const res = await fetch(cloudinaryURL(join(params.prefix ?? prefix, params.filename)));
      if (!res.ok || !res.body) return new Response("Not found", { status: 404 });
      const headers = new Headers();
      for (const h of ["content-type", "content-length", "etag", "last-modified"]) {
        const v = res.headers.get(h);
        if (v) headers.set(h, v);
      }
      headers.set("cache-control", "public, max-age=31536000, immutable");
      return new Response(res.body, { status: 200, headers });
    },
  });
