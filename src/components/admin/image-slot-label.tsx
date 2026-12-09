"use client";

import { useRowLabel } from "@payloadcms/ui";
import type { MdImageBlock } from "@/payload-types";

/** Block header for an image slot: "Image slot · screens · carousel · 2/4". */
export function ImageSlotLabel() {
  const { data } = useRowLabel<Partial<MdImageBlock>>();
  const filled = data?.images?.length ?? 0;
  const count = data?.count ?? 1;
  const parts = ["Image slot", data?.key, data?.layout, `${filled}/${count}`].filter(Boolean);
  return (
    <span>
      {parts.join(" · ")}
      {filled === 0 && <span style={{ color: "var(--theme-warning-600, #b7791f)" }}> · needs images</span>}
    </span>
  );
}
