import { getProjects, getSettings } from "@/lib/data";
import { OG_SIZE, stackCard } from "@/lib/og";

const s = getSettings();

export const alt = `About ${s.shortName}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return stackCard({
    label: "About",
    title: `${s.role} in\n${s.location}`,
    subtitle: (s.skills ?? []).map((k) => k.title).join(" · "),
    covers: getProjects({ featured: true }).flatMap((p) => (p.cover ? [p.cover.url] : [])),
  });
}
