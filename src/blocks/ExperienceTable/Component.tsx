import type { ExperienceTableBlock } from "@/content/types";
import { getExperience, getSettings } from "@/lib/data";
import { TableClient } from "./TableClient";

export function ExperienceTable({ block }: { block: ExperienceTableBlock }) {
  return <TableClient block={block} experience={getExperience()} studies={getSettings().studies ?? []} />;
}
