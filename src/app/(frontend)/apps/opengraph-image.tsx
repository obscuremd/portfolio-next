import { getDownloads, getSettings } from "@/lib/data";
import { OG_SIZE, stackCard } from "@/lib/og";

const s = getSettings();

export const alt = `Android apps and games by ${s.shortName}, ready to install`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const apps = getDownloads();
  return stackCard({
    label: "Apps",
    title: "Install the apps",
    subtitle: `${apps.map((p) => p.title).join(" · ")}. Android builds, direct from GitHub.`,
    covers: apps.flatMap((p) => (p.cover ? [p.cover.url] : [])),
  });
}
