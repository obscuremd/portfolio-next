import { getProjects, getSettings } from "@/lib/data";
import { OG_SIZE, stackCard } from "@/lib/og";

const s = getSettings();

export const alt = `Selected work by ${s.shortName}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const projects = getProjects();
  return stackCard({
    label: "Work",
    title: "Selected work",
    subtitle: projects.map((p) => p.title).join(" · "),
    covers: projects.flatMap((p) => (p.cover ? [p.cover.url] : [])),
  });
}
