import { HorizontalGallery } from "@/components/case/horizontal-gallery";
import { MediaView } from "@/components/media/media-view";
import { FadeIn } from "@/components/motion/fade-in";
import { MediaReveal } from "@/components/motion/media-reveal";
import { Container } from "@/components/ui/section";
import { asMedia, cx } from "@/lib/utils";
import type { Media, MdImageBlock } from "@/payload-types";
import { Carousel } from "./carousel";

const DEFAULT_ASPECT: Record<string, string> = {
  single: "16 / 10",
  full: "21 / 9",
  row: "4 / 5",
  grid: "4 / 3",
  carousel: "16 / 10",
  scroll: "16 / 10",
};

/** Aspect for one frame: the slot's setting, else the image's own shape, else the layout's default. */
function ratio(block: MdImageBlock, media: Media | null) {
  if (block.aspect && block.aspect !== "auto") return block.aspect.replace("/", " / ");
  if (media?.width && media.height && block.layout !== "row" && block.layout !== "grid") return `${media.width} / ${media.height}`;
  return DEFAULT_ASPECT[block.layout ?? "single"];
}

function Frame({
  block,
  media,
  index,
  total,
  sizes,
  className,
}: {
  block: MdImageBlock;
  media: Media | null;
  index: number;
  total: number;
  sizes: string;
  className?: string;
}) {
  return (
    <div className={cx("relative overflow-hidden rounded-xl bg-graphite", className)} style={{ aspectRatio: ratio(block, media) }}>
      <MediaView
        media={media}
        sizes={sizes}
        fallbackTitle={block.caption || block.key}
        fallbackSubtitle={total > 1 ? `${index + 1} / ${total}` : "Image slot"}
      />
    </div>
  );
}

function Caption({ text, className }: { text?: string | null; className?: string }) {
  if (!text) return null;
  return <figcaption className={cx("mt-4 font-mono text-[11px] uppercase text-[var(--muted-fg)]", className)}>{text}</figcaption>;
}

/**
 * An #image slot. Until images are uploaded it shows `count` designed
 * placeholders, so the layout reads right while assets are being made.
 */
export function ImageSlot({ block, inColumn }: { block: MdImageBlock; inColumn?: boolean }) {
  const uploaded = (block.images ?? []).map((m) => asMedia(m)).filter((m): m is Media => Boolean(m?.url));
  const items: (Media | null)[] = uploaded.length ? uploaded : Array.from({ length: Math.max(1, block.count ?? 1) }, () => null);
  const total = items.length;
  const layout = block.layout ?? "single";

  if (layout === "full") {
    return (
      <figure>
        <MediaReveal parallax={12} className="rounded-none bg-graphite" style={{ aspectRatio: ratio(block, items[0]), maxHeight: "100svh", width: "100%" }}>
          <MediaView media={items[0]} sizes="100vw" fallbackTitle={block.caption || block.key} fallbackSubtitle="Image slot" />
        </MediaReveal>
        <Caption text={block.caption} className="px-5 md:px-10" />
      </figure>
    );
  }

  if (layout === "scroll") {
    if (uploaded.length) {
      return (
        <figure>
          <HorizontalGallery images={uploaded} title={block.caption || block.key} />
          <Container>
            <Caption text={block.caption} />
          </Container>
        </figure>
      );
    }
    // Nothing uploaded yet: a plain strip of placeholders rather than a pinned section.
  }

  if (layout === "single") {
    const frame = (
      <figure>
        <MediaReveal className="rounded-xl bg-graphite" style={{ aspectRatio: ratio(block, items[0]), width: "100%" }}>
          <MediaView
            media={items[0]}
            sizes={inColumn ? "(min-width: 768px) 70vw, 100vw" : "(min-width: 1680px) 1600px, 100vw"}
            fallbackTitle={block.caption || block.key}
            fallbackSubtitle="Image slot"
          />
        </MediaReveal>
        <Caption text={block.caption} />
      </figure>
    );
    return inColumn ? frame : <Container>{frame}</Container>;
  }

  let body;
  if (layout === "carousel") {
    body = (
      <Carousel
        label={block.caption || block.key}
        slides={items.map((m, i) => (
          <Frame key={i} block={block} media={m} index={i} total={total} sizes="(min-width: 768px) 64vw, 85vw" />
        ))}
      />
    );
  } else if (layout === "grid") {
    body = (
      <FadeIn className={cx("grid grid-cols-2 gap-3 md:gap-5", total > 4 && "md:grid-cols-3")} y={50}>
        {items.map((m, i) => (
          <Frame key={i} block={block} media={m} index={i} total={total} sizes="(min-width: 768px) 33vw, 50vw" />
        ))}
      </FadeIn>
    );
  } else {
    // row, and scroll before anything is uploaded
    body = (
      <FadeIn
        className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:grid md:auto-cols-fr md:grid-flow-col md:gap-5 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden"
        y={50}
      >
        {items.map((m, i) => (
          <Frame
            key={i}
            block={block}
            media={m}
            index={i}
            total={total}
            sizes={`(min-width: 768px) ${Math.round(100 / total)}vw, 72vw`}
            className="w-[72%] shrink-0 snap-start md:w-auto"
          />
        ))}
      </FadeIn>
    );
  }

  return (
    <Container>
      <figure>
        {body}
        <Caption text={block.caption} />
      </figure>
    </Container>
  );
}
