"use client";

import { useRef } from "react";
import { RevealText } from "@/components/motion/reveal-text";
import { FadeIn } from "@/components/motion/fade-in";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { ProjectCard } from "@/components/work/project-card";
import { gsap, motion, useGSAP } from "@/lib/gsap";
import type { FeaturedWorkBlock, Project } from "@/content/types";

/**
 * Pinned deck: the stage pins for (cards − 1) viewport heights. Each card rises
 * from below and covers the last, while the ones underneath shrink, lift and
 * darken so their top edges peek out like a stack.
 */
export function StackedWork({ block, projects }: { block: FeaturedWorkBlock; projects: Project[] }) {
  const stage = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`(min-width: 768px) and ${motion.ok}`, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
        if (cards.length < 2) return;
        gsap.set(cards.slice(1), { yPercent: 115 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage.current,
            start: "top top",
            end: () => `+=${(cards.length - 1) * window.innerHeight * 0.95}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        cards.forEach((card, i) => {
          if (i === 0) return;
          const at = i - 1;
          tl.to(card, { yPercent: 0, ease: "none", duration: 1 }, at);
          tl.fromTo(
            card.querySelector("[data-card-media]"),
            { yPercent: 12 },
            { yPercent: 0, ease: "none", duration: 1 },
            at,
          );
          cards.slice(0, i).forEach((prev, j) => {
            const depth = i - j;
            tl.to(prev, { scale: 1 - depth * 0.045, yPercent: -depth * 3.2, ease: "none", duration: 1 }, at);
            tl.to(prev.querySelector("[data-shade]"), { opacity: Math.min(depth * 0.28, 0.75), ease: "none", duration: 1 }, at);
          });
        });
      });
    },
    { scope: stage, dependencies: [projects.length] },
  );

  return (
    <Section settings={block.section} className="!pb-0">
      <Container className="flex flex-wrap items-end justify-between gap-6">
        <div>
          {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
          {block.heading && (
            <RevealText as="h2" className="mt-4 text-h2 font-medium">
              {block.heading}
            </RevealText>
          )}
        </div>
        {block.cta?.href && block.cta.label && <RollButton href={block.cta.href} label={block.cta.label} />}
      </Container>

      {/* Desktop: pinned stack. */}
      <div ref={stage} className="relative hidden h-svh items-center md:flex">
        <Container className="relative h-[74svh] max-w-[min(1400px,calc(74svh*1.6_+_5rem))]">
          {projects.map((p, i) => (
            <div key={p.slug} data-card className="absolute inset-0 origin-top will-change-transform" style={{ zIndex: i + 1 }}>
              <ProjectCard project={p} index={i} total={projects.length} className="size-full" sizes="(min-width: 1400px) 1400px, 90vw" />
              <div data-shade aria-hidden className="pointer-events-none absolute inset-0 rounded-xl bg-black opacity-0" />
            </div>
          ))}
        </Container>
      </div>

      {/* Mobile: a plain list, captions under the covers. */}
      <Container className="mt-10 pb-24 md:hidden">
        <FadeIn className="flex flex-col gap-12">
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} total={projects.length} variant="below" sizes="100vw" />
          ))}
        </FadeIn>
      </Container>
    </Section>
  );
}
