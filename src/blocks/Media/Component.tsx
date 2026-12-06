import { MediaView } from "@/components/media/media-view";
import { MediaReveal } from "@/components/motion/media-reveal";
import { Container, Section } from "@/components/ui/section";
import { asMedia, cx } from "@/lib/utils";
import type { MediaBlock as MediaBlockType } from "@/payload-types";

/** One image or loop, wiped in on scroll, contained or edge to edge. */
export function MediaBlock({ block }: { block: MediaBlockType }) {
  const media = asMedia(block.media);
  const full = block.width === "full";
  const ratio = media?.width && media.height ? `${media.width} / ${media.height}` : "16 / 9";

  const frame = (
    <figure>
      <MediaReveal
        parallax={block.parallax ? 12 : 0}
        className={cx("bg-graphite", full ? "rounded-none" : "rounded-xl")}
        style={{ aspectRatio: ratio, maxHeight: full ? "100svh" : undefined, width: "100%" }}
      >
        <MediaView media={media} sizes={full ? "100vw" : "(min-width: 1680px) 1600px, 100vw"} />
      </MediaReveal>
      {block.caption && (
        <figcaption className={cx("mt-4 font-mono text-[11px] uppercase text-[var(--muted-fg)]", full && "px-5 md:px-10")}>
          {block.caption}
        </figcaption>
      )}
    </figure>
  );

  return <Section settings={block.section}>{full ? frame : <Container>{frame}</Container>}</Section>;
}
