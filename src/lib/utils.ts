import type { Download, Media } from "@/content/types";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const ext = (m?: Media | null) => (m?.filename ?? m?.url ?? "").split("?")[0].split(".").pop()?.toLowerCase() ?? "";

export const isVideo = (m?: Media | null) => Boolean(m?.mimeType?.startsWith("video/") || ["mp4", "webm", "mov"].includes(ext(m)));
export const isModel = (m?: Media | null) => Boolean(m?.mimeType?.startsWith("model/") || ext(m) === "glb");

export const isExternal = (href: string) => /^(https?:)?\/\//.test(href) || href.startsWith("mailto:") || href.startsWith("tel:");

/** "/work/euro65-inventory" -> "Euro65 Inventory" (transition label). */
export function labelForPath(pathname: string) {
  if (pathname === "/") return "Home";
  const last = pathname.split("/").filter(Boolean).pop() ?? "";
  return last.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatBytes(bytes?: number | null) {
  if (!bytes) return "";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
}

/** "APK · 27.6 MB · 0.0.5 beta" */
export const downloadMeta = (d: Download) =>
  [d.platform === "android" ? "APK" : d.platform, formatBytes(d.size), d.version].filter(Boolean).join(" · ");

export const lines = (text?: string | null) => (text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
