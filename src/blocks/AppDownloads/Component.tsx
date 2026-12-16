import { AppRow } from "@/components/apps/app-row";
import { FadeIn } from "@/components/motion/fade-in";
import { RevealText } from "@/components/motion/reveal-text";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import type { AppDownloadsBlock } from "@/content/types";
import { getDownloads } from "@/lib/data";

export function AppDownloads({ block }: { block: AppDownloadsBlock }) {
  const apps = getDownloads();
  if (!apps.length) return null;
  return (
    <Section settings={block.section}>
      <Container>
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
            {block.heading && (
              <RevealText as="h2" className="mt-4 text-h2 font-medium">
                {block.heading}
              </RevealText>
            )}
          </div>
          <div className="space-y-6 md:col-span-4 md:col-start-9">
            {block.intro && <p className="text-[var(--muted-fg)]">{block.intro}</p>}
            {block.cta?.href && block.cta.label && <RollButton href={block.cta.href} label={block.cta.label} variant="ghost" />}
          </div>
        </div>
        <FadeIn as="ul" className="mt-14 border-b border-[var(--line)]">
          {apps.map((p) => (
            <AppRow key={p.slug} project={p} download={p.download} />
          ))}
        </FadeIn>
      </Container>
    </Section>
  );
}
