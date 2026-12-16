import { getCaseStudies, getProject, getSettings } from "@/lib/data";
import { OG_SIZE, splitCard } from "@/lib/og";

const s = getSettings();

export const alt = `Project preview from ${s.shortName}'s portfolio`;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getCaseStudies().map((p) => ({ slug: p.slug }));
}

const STATUS = { live: "Live", beta: "Beta", "in-progress": "In development" } as const;
const KIND = { web: "Web", app: "Android app", game: "Game" } as const;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug)!;
  return splitCard({
    label: p.kind ? KIND[p.kind] : "Project",
    title: p.title,
    subtitle: p.subtitle ?? p.summary,
    cover: p.cover?.url,
    tags: p.tags ?? [],
    status: p.status ? STATUS[p.status] : null,
    path: `/work/${p.slug}`,
  });
}
