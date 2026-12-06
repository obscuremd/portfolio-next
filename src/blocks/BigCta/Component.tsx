import type { BigCtaBlock } from "@/payload-types";
import { CtaClient } from "./CtaClient";

export function BigCta({ block }: { block: BigCtaBlock }) {
  return <CtaClient block={block} />;
}
