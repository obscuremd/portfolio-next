import { getResume } from "@/lib/resume";
import { OG_SIZE, sheetCard } from "@/lib/og";

const r = getResume();

export const alt = `${r.name}, résumé`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return sheetCard({
    name: r.name,
    headline: `${r.role}. Web products, Android apps and games.`,
    rows: [
      { label: "Experience", lines: r.experience.slice(0, 3).map((e) => `${e.company} · ${e.role}`) },
      { label: "Selected work", lines: r.work.slice(0, 3).map((w) => `${w.title} · ${w.blurb}`) },
      { label: "Skills", lines: r.skills.slice(0, 3).map((k) => `${k.title} · ${k.tool}`) },
      { label: "Contact", lines: [r.email, ...r.links.slice(1).map((l) => l.text)] },
    ],
  });
}
