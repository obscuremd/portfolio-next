import { getSettings } from "@/lib/data";
import type { AboutBentoBlock } from "@/payload-types";
import { BentoClient } from "./BentoClient";

export async function AboutBento({ block }: { block: AboutBentoBlock }) {
  const settings = await getSettings();
  return <BentoClient block={block} settings={settings} />;
}
