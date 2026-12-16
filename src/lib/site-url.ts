import { settings } from "@/content/site";

const https = (host?: string) => (host ? `https://${host}` : undefined);

/**
 * The address this build is served from, for absolute URLs in share previews:
 * an explicit NEXT_PUBLIC_SITE_URL, else Vercel's production or preview URL,
 * else localhost in dev, else `siteUrl` from src/content/site.ts.
 */
export function siteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_ENV === "production" ? https(process.env.VERCEL_PROJECT_PRODUCTION_URL) : undefined) ||
    (process.env.VERCEL_ENV === "preview" ? https(process.env.VERCEL_URL) : undefined) ||
    (process.env.NODE_ENV === "development" ? "http://localhost:3100" : undefined) ||
    settings.siteUrl
  );
}

/** The public address, never localhost or a preview: what a printed résumé should point people to. */
export function publicSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || https(process.env.VERCEL_PROJECT_PRODUCTION_URL) || settings.siteUrl;
}

/** "https://github.com/obscuremd/" -> "github.com/obscuremd" */
export const prettyUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
