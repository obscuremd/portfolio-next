import { getProjects } from "@/lib/data";
import { asDoc } from "@/lib/utils";
import type { FeaturedWorkBlock, Project } from "@/payload-types";
import { StackedWork } from "./StackedWork";

export async function FeaturedWork({ block }: { block: FeaturedWorkBlock }) {
  // Picked projects the visitor can't read (unpublished) come back as bare ids
  // and drop out here; with none left, fall back to every Featured project.
  const picked = (block.projects ?? []).map((p) => asDoc<Project>(p)).filter((p): p is Project => Boolean(p));
  const projects = picked.length ? picked : await getProjects({ featured: true });
  if (!projects.length) return null;
  return <StackedWork block={block} projects={projects} />;
}
