/** Where each previewable collection lives on the site. */
export function pathFor(collection: string, slug?: string | null): string {
  if (!slug) return "/";
  switch (collection) {
    case "pages":
      return slug === "home" ? "/" : `/${slug}`;
    case "projects":
      return `/work/${slug}`;
    case "lab":
      return `/lab/${slug}`;
    default:
      return "/";
  }
}

/** URL Payload's admin opens for Preview and in the Live Preview iframe. */
export function previewUrl(collection: string, slug?: string | null): string {
  const params = new URLSearchParams({
    path: pathFor(collection, slug),
    secret: process.env.PREVIEW_SECRET ?? "",
  });
  const base = process.env.NEXT_PUBLIC_SERVER_URL ?? "";
  return `${base}/next/preview?${params.toString()}`;
}
