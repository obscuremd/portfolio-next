import type { Metadata } from "next";
import { getSettings } from "@/lib/data";

const s = getSettings();

export const defaultTitle = `${s.shortName} — ${s.role ?? "Portfolio"}`;

/**
 * Title, description, canonical URL and share-preview tags for one page.
 *
 * The preview image comes from the page's opengraph-image.tsx, so this never
 * sets `images`: a page that sets openGraph.images would override that file.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
}: {
  /** Leave out for the home page. */
  title?: string;
  description?: string | null;
  /** e.g. "/work/artwand" */
  path: string;
  type?: "website" | "article" | "profile";
}): Metadata {
  const shareTitle = title ? `${title} — ${s.shortName}` : defaultTitle;
  const desc = description ?? s.metaDescription ?? undefined;
  return {
    ...(title ? { title } : {}),
    description: desc,
    alternates: { canonical: path },
    openGraph: { type, url: path, siteName: s.name, locale: "en_GB", title: shareTitle, description: desc },
    twitter: { card: "summary_large_image", title: shareTitle, description: desc },
  };
}
