import type { ServicesBlock } from "@/content/types";
import { getProject } from "@/lib/data";
import { ServicesClient, type Service } from "./ServicesClient";

export function Services({ block }: { block: ServicesBlock }) {
  const items: Service[] = (block.items ?? []).map((item) => {
    const p = item.project ? getProject(item.project) : null;
    return {
      title: item.title,
      tool: item.tool ?? null,
      body: item.body ?? null,
      deliverables: item.deliverables ?? [],
      href: item.href ?? (p ? `/work/${p.slug}` : null),
      project: p ? { title: p.title, subtitle: p.subtitle ?? null, cover: p.cover ?? null } : null,
    };
  });
  if (!items.length) return null;
  return <ServicesClient block={block} items={items} />;
}
