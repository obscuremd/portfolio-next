import { RenderBlocks } from "@/blocks/RenderBlocks";
import type { Page } from "@/payload-types";

/** A CMS page is just its stack of blocks. */
export function PageView({ page }: { page: Page }) {
  return <RenderBlocks blocks={page.layout} />;
}
