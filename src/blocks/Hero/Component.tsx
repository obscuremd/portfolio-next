import type { HeroBlock } from "@/content/types";
import { getSettings } from "@/lib/data";
import { HeroClient } from "./HeroClient";

export function Hero({ block }: { block: HeroBlock }) {
  const settings = getSettings();
  return <HeroClient block={block} timezone={settings.timezone} location={settings.location} />;
}
