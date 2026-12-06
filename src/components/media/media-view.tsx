import Image from "next/image";
import type { Media } from "@/payload-types";
import { cx, isVideo } from "@/lib/utils";
import { CoverFallback } from "./cover-fallback";

/**
 * Renders a Payload media doc as a filling image or a silent looping video.
 * With no media it renders a designed typographic fallback, so empty slots
 * still look intentional while assets are being produced.
 */
export function MediaView({
  media,
  fallbackTitle,
  fallbackSubtitle,
  className,
  sizes = "100vw",
  priority,
  tone = "dark",
}: {
  media?: Media | null;
  fallbackTitle?: string;
  fallbackSubtitle?: string | null;
  className?: string;
  sizes?: string;
  priority?: boolean;
  tone?: "dark" | "light";
}) {
  if (!media?.url) {
    return <CoverFallback title={fallbackTitle} subtitle={fallbackSubtitle} tone={tone} className={className} />;
  }

  if (isVideo(media)) {
    return (
      <video
        className={cx("size-full object-cover", className)}
        src={media.url}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={media.alt}
      />
    );
  }

  const position =
    media.focalX != null && media.focalY != null ? `${media.focalX}% ${media.focalY}%` : "50% 50%";

  return (
    <Image
      src={media.url}
      alt={media.alt}
      fill
      sizes={sizes}
      priority={priority}
      className={cx("object-cover", className)}
      style={{ objectPosition: position }}
    />
  );
}
