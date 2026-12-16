import type { ServicesBlock } from "@/content/types";
import { ServicesClient } from "./ServicesClient";

export function Services({ block }: { block: ServicesBlock }) {
  if (!block.items?.length) return null;
  return <ServicesClient block={block} />;
}
