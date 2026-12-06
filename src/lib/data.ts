import config from "@payload-config";
import { draftMode } from "next/headers";
import { getPayload, type Where } from "payload";
import { cache } from "react";
import type { Experience, Lab, Page, Project, Setting } from "@/payload-types";

/**
 * All site content comes from Payload's Local API: same process, no HTTP hop.
 * The REST and GraphQL APIs (/api, /api/graphql) expose the same data to other
 * clients such as your games and apps.
 *
 * Public requests read published documents only (overrideAccess: false applies
 * the collections' access rules). In Draft Mode, entered through
 * /next/preview with the preview secret, drafts are read instead.
 */
export const getClient = cache(() => getPayload({ config }));

async function draftState() {
  const { isEnabled } = await draftMode();
  return { draft: isEnabled, overrideAccess: isEnabled };
}

export const getSettings = cache(async (): Promise<Setting> => {
  const payload = await getClient();
  return payload.findGlobal({ slug: "settings", depth: 1 });
});

export const getPage = cache(async (slug: string): Promise<Page | null> => {
  const payload = await getClient();
  const res = await payload.find({
    collection: "pages",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    ...(await draftState()),
  });
  return res.docs[0] ?? null;
});

export async function getPageSlugs(): Promise<string[]> {
  const payload = await getClient();
  const res = await payload.find({
    collection: "pages",
    limit: 200,
    depth: 0,
    select: { slug: true },
    overrideAccess: false,
  });
  return res.docs.map((d) => d.slug).filter((s) => s !== "home");
}

export const getProjects = cache(async (opts: { featured?: boolean } = {}): Promise<Project[]> => {
  const payload = await getClient();
  const where: Where = opts.featured ? { featured: { equals: true } } : {};
  const res = await payload.find({
    collection: "projects",
    where,
    sort: "order",
    limit: 100,
    depth: 1,
    ...(await draftState()),
  });
  return res.docs;
});

export const getProject = cache(async (slug: string): Promise<Project | null> => {
  const payload = await getClient();
  const res = await payload.find({
    collection: "projects",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    ...(await draftState()),
  });
  return res.docs[0] ?? null;
});

export async function getProjectSlugs(): Promise<string[]> {
  const payload = await getClient();
  const res = await payload.find({
    collection: "projects",
    where: { "caseStudy.enabled": { equals: true } },
    limit: 200,
    depth: 0,
    select: { slug: true },
    overrideAccess: false,
  });
  return res.docs.map((d) => d.slug);
}

export const getExperience = cache(async (): Promise<Experience[]> => {
  const payload = await getClient();
  const res = await payload.find({ collection: "experience", sort: "order", limit: 50, depth: 0 });
  return res.docs;
});

export const getLabItems = cache(
  async (opts: { kind?: "game" | "app" | "experiment" | "all"; limit?: number } = {}): Promise<Lab[]> => {
    const payload = await getClient();
    const where: Where = opts.kind && opts.kind !== "all" ? { kind: { equals: opts.kind } } : {};
    const res = await payload.find({
      collection: "lab",
      where,
      sort: "-updatedAt",
      limit: opts.limit ?? 100,
      depth: 1,
      ...(await draftState()),
    });
    return res.docs;
  },
);

export const getLabItem = cache(async (slug: string): Promise<Lab | null> => {
  const payload = await getClient();
  const res = await payload.find({
    collection: "lab",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    ...(await draftState()),
  });
  return res.docs[0] ?? null;
});

export async function getLabSlugs(): Promise<string[]> {
  const payload = await getClient();
  const res = await payload.find({
    collection: "lab",
    limit: 200,
    depth: 0,
    select: { slug: true },
    overrideAccess: false,
  });
  return res.docs.map((d) => d.slug);
}
