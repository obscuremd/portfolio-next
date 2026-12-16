import { markIcon } from "@/lib/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon on iOS: the mark on ink, since iOS fills transparency with black anyway. */
export default function AppleIcon() {
  return markIcon(180, { square: true });
}
