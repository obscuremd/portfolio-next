import type { AboutBentoBlock } from "@/content/types";
import { getSettings } from "@/lib/data";
import { BentoClient } from "./BentoClient";

export function AboutBento({ block }: { block: AboutBentoBlock }) {
  return <BentoClient block={block} settings={getSettings()} />;
}
