import type { ImpactRailBlock } from "@/content/types";
import { RailClient } from "./RailClient";

export function ImpactRail({ block }: { block: ImpactRailBlock }) {
  if (!block.items?.length) return null;
  return <RailClient block={block} />;
}
