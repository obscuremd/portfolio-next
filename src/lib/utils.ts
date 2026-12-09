import type { Media } from "@/payload-types";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/** Payload relationships are either an id or the populated doc. */
export function asDoc<T extends { id: number | string }>(value: T | number | string | null | undefined): T | null {
  return value && typeof value === "object" ? value : null;
}

export const asMedia = (value: Media | number | string | null | undefined) => asDoc<Media>(value);

export const isVideo = (m?: Media | null) => Boolean(m?.mimeType?.startsWith("video/"));
export const isModel = (m?: Media | null) =>
  Boolean(m?.mimeType?.startsWith("model/") || m?.filename?.toLowerCase().endsWith(".glb"));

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

export const lines = (text?: string | null) => (text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
