import { LabCard } from "@/components/lab/lab-card";
import { FadeIn } from "@/components/motion/fade-in";
import { RevealText } from "@/components/motion/reveal-text";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { getLabItems } from "@/lib/data";
import type { LabGridBlock } from "@/payload-types";

export async function LabGrid({ block }: { block: LabGridBlock }) {
  const items = await getLabItems({ kind: block.kind ?? "all", limit: block.limit ?? 6 });
  // Nothing published yet: hide the section rather than show an empty shelf.
  if (!items.length) return null;

  return (
    <Section settings={block.section}>
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
            {block.heading && (
              <RevealText as="h2" className="mt-4 text-h2 font-medium">
                {block.heading}
              </RevealText>
            )}
            {block.intro && <p className="mt-5 max-w-lg text-[var(--muted-fg)]">{block.intro}</p>}
          </div>
          {block.cta?.href && block.cta.label && <RollButton href={block.cta.href} label={block.cta.label} />}
        </div>
        <FadeIn className="mt-12 grid gap-x-5 gap-y-12 md:grid-cols-3">
          {items.map((item) => (
            <LabCard key={item.id} item={item} />
          ))}
        </FadeIn>
      </Container>
    </Section>
  );
}
