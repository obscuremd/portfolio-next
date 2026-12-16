import type { BigCtaBlock } from "@/content/types";
import { CtaClient } from "./CtaClient";

export function BigCta({ block }: { block: BigCtaBlock }) {
  return <CtaClient block={block} />;
}
