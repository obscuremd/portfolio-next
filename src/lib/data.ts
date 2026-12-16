import { projects } from "@/content/projects";
import { experience, home, settings } from "@/content/site";
import type { Project } from "@/content/types";

/** Read-only access to the content in src/content. */

export const getSettings = () => settings;
export const getHome = () => home;
export const getExperience = () => experience;

export function getProjects({ featured }: { featured?: boolean } = {}): Project[] {
  return featured ? projects.filter((p) => p.featured) : projects;
}

export const getProject = (slug: string) => projects.find((p) => p.slug === slug) ?? null;

/** Projects with a case-study page at /work/<slug>. */
export const getCaseStudies = () => projects.filter((p) => p.caseStudy?.enabled);

/** Projects with an installable build. */
export const getDownloads = () => projects.filter((p): p is Project & { download: NonNullable<Project["download"]> } => Boolean(p.download));
