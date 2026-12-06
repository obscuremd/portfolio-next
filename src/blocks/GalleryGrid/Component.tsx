import { draftMode } from "next/headers";
import { RevealText } from "@/components/motion/reveal-text";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { asMedia } from "@/lib/utils";
import type { GalleryGridBlock, Media } from "@/payload-types";
import { GalleryClient } from "./GalleryClient";

export async function GalleryGrid({ block }: { block: GalleryGridBlock }) {
  const images = (block.images ?? []).map((m) => asMedia(m)).filter((m): m is Media => Boolean(m?.url));
  const { isEnabled: preview } = await draftMode();
  // Public visitors never see an empty gallery; editors get a hint in preview.
  if (!images.length && !preview) return null;

  return (
    <Section settings={block.section}>
      <Container>
        {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
        {block.heading && (
          <RevealText as="h2" className="mt-4 text-h2 font-medium">
            {block.heading}
          </RevealText>
        )}
        {images.length ? (
          <GalleryClient images={images} />
        ) : (
          <p className="mt-12 rounded-xl border border-dashed border-[var(--line)] p-10 text-center font-mono text-xs uppercase text-[var(--muted-fg)]">
            ( Add images to this gallery block in the CMS )
          </p>
        )}
      </Container>
    </Section>
  );
}
