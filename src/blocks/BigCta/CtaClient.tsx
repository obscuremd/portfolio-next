"use client";

import { useRef } from "react";
import { Magnetic } from "@/components/motion/magnetic";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { gsap, motion, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { lines } from "@/lib/utils";
import type { BigCtaBlock } from "@/content/types";

/** Giant type whose characters are scrubbed into place by scroll; the asterisk spins with scroll speed. */
export function CtaClient({ block }: { block: BigCtaBlock }) {
  const root = useRef<HTMLDivElement>(null);
  const headline = lines(block.headline);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        SplitText.create("[data-cta-line]", {
          type: "chars",
          mask: "chars",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.chars, {
              yPercent: 110,
              rotate: 8,
              stagger: 0.025,
              ease: "power3.out",
              scrollTrigger: { trigger: root.current, start: "top 80%", end: "top 25%", scrub: 1 },
            }),
        });

        const spin = gsap.to("[data-asterisk]", { rotate: 360, duration: 8, repeat: -1, ease: "none" });
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const boost = gsap.utils.clamp(1, 8, 1 + Math.abs(self.getVelocity()) / 250);
            gsap.to(spin, { timeScale: boost, duration: 0.2, overwrite: true });
            gsap.to(spin, { timeScale: 1, duration: 1.2, delay: 0.2 });
          },
        });
        gsap.from("[data-cta-fade]", {
          autoAlpha: 0,
          y: 24,
          stagger: 0.1,
          duration: 1,
          scrollTrigger: { trigger: root.current, start: "top 55%", toggleActions: "play none none none" },
        });
        return () => st.kill();
      });
    },
    { scope: root },
  );

  return (
    <Section settings={block.section} className="overflow-hidden">
      <Container>
        <div ref={root} className="flex flex-col items-center py-8 text-center md:py-16">
          {block.eyebrow && (
            <Eyebrow className="flex items-center gap-2">
              <span data-asterisk className="inline-block text-accent">
                ✳
              </span>
              {block.eyebrow}
            </Eyebrow>
          )}
          <h2 className="mt-8 text-display font-medium uppercase">
            {headline.map((line, i) => (
              <span key={i} data-cta-line className="block">
                {line}
                {i === headline.length - 1 && <span className="text-accent">.</span>}
              </span>
            ))}
          </h2>
          {block.body && (
            <p data-cta-fade className="mt-10 max-w-md text-[var(--muted-fg)]">
              {block.body}
            </p>
          )}
          <div data-cta-fade className="mt-8 flex flex-wrap justify-center gap-3">
            {block.primaryCta?.href && block.primaryCta.label && (
              <Magnetic>
                <RollButton href={block.primaryCta.href} label={block.primaryCta.label} size="lg" />
              </Magnetic>
            )}
            {block.secondaryCta?.href && block.secondaryCta.label && (
              <Magnetic>
                <RollButton href={block.secondaryCta.href} label={block.secondaryCta.label} variant="ghost" size="lg" />
              </Magnetic>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}
