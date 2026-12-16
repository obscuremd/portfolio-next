import { markIcon } from "@/lib/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** The favicon: the green initials mark from the nav. */
export default function Icon() {
  return markIcon(32);
}
