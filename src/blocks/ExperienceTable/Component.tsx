import { getExperience, getSettings } from "@/lib/data";
import type { ExperienceTableBlock } from "@/payload-types";
import { TableClient } from "./TableClient";

export async function ExperienceTable({ block }: { block: ExperienceTableBlock }) {
  const [experience, settings] = await Promise.all([getExperience(), getSettings()]);
  return <TableClient block={block} experience={experience} studies={settings.studies ?? []} />;
}
