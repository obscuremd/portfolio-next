import { RevealText } from "@/components/motion/reveal-text";
import { RichText } from "@/components/rich-text";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { cx } from "@/lib/utils";
import type { ContentBlock } from "@/payload-types";

/** Free text: a big statement on the left with rich text on the right, or one centred column. */
export function Content({ block }: { block: ContentBlock }) {
  const split = (block.layout ?? "split") === "split";
  return (
    <Section settings={block.section}>
      <Container>
        <div className={cx(split ? "grid gap-10 md:grid-cols-12" : "mx-auto max-w-3xl")}>
          <div className={cx(split && "md:col-span-6")}>
            {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
            {block.statement && (
              <RevealText
                as="h2"
                className="mt-5 text-h2 font-medium"
              >
                {block.statement}
              </RevealText>
            )}
          </div>
          {block.richText && (
            <div className={cx(split ? "md:col-span-5 md:col-start-8 md:pt-10" : "mt-10")}>
              <RichText data={block.richText} />
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}
