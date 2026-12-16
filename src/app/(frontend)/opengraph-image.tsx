import { home } from "@/content/site";
import { getProjects, getSettings } from "@/lib/data";
import { OG_SIZE, stackCard } from "@/lib/og";

const s = getSettings();

export const alt = `${s.shortName}, ${s.role}: web, mobile and games`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const hero = home.layout.find((b) => b.blockType === "hero");
  return stackCard({
    label: "Portfolio",
    title: hero?.headline ?? `${s.role}\n${s.title}`,
    subtitle: `${s.role} in ${s.location}. Web products, Android apps and games.`,
    covers: getProjects({ featured: true }).flatMap((p) => (p.cover ? [p.cover.url] : [])),
  });
}
