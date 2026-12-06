import { getSettings } from "@/lib/data";
import type { HeroBlock } from "@/payload-types";
import { HeroClient } from "./HeroClient";

export async function Hero({ block }: { block: HeroBlock }) {
  const settings = await getSettings();
  return <HeroClient block={block} timezone={settings.timezone} location={settings.location} />;
}
