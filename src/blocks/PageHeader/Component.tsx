import { PageTitle } from "@/components/ui/page-title";
import type { PageHeaderBlock } from "@/payload-types";

export function PageHeader({ block }: { block: PageHeaderBlock }) {
  return (
    <PageTitle
      settings={block.section}
      eyebrow={block.eyebrow}
      title={block.title}
      intro={block.intro}
      arrow={block.showArrow ?? true}
    />
  );
}
