import type { FeaturedWorkBlock, Project } from "@/content/types";
import { getProject, getProjects } from "@/lib/data";
import { StackedWork } from "./StackedWork";

export function FeaturedWork({ block }: { block: FeaturedWorkBlock }) {
  // Slugs picked on the block, in order; with none, every featured project.
  const picked = (block.projects ?? []).map(getProject).filter((p): p is Project => Boolean(p));
  const projects = picked.length ? picked : getProjects({ featured: true });
  if (!projects.length) return null;
  return <StackedWork block={block} projects={projects} />;
}
