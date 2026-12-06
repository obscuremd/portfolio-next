"use client";

import { useRef, useState } from "react";
import { Clock } from "@/components/layout/clock";
import { MediaView } from "@/components/media/media-view";
import { HeroVisual } from "@/components/three/hero-visual";
import type { SceneControl } from "@/components/three/scene";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Section } from "@/components/ui/section";
import { gsap, motion, useGSAP } from "@/lib/gsap";
import { onIntroReady } from "@/lib/intro";
import { asMedia, isModel, lines } from "@/lib/utils";
import type { HeroBlock } from "@/payload-types";

export function HeroClient({
  block,
  timezone,
  location,
}: {
  block: HeroBlock;
  timezone?: string | null;
  location?: string | null;
}) {
  const root = useRef<HTMLDivElement>(null);
  // One mutable object shared with the 3D scene; GSAP writes, useFrame reads.
  const [control] = useState<SceneControl>(() => ({ scroll: 0, intro: 0 }));
  const media = asMedia(block.visual?.media);
  const kind = block.visual?.kind ?? "procedural";
  const show3d = kind === "procedural" || (kind === "model" && isModel(media));
  const headline = lines(block.headline);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(motion.ok, () => {
        gsap.set("[data-line]", { yPercent: 115 });
        gsap.set("[data-hero-fade]", { autoAlpha: 0, y: 20 });
        gsap.set("[data-hero-media]", { autoAlpha: 0, scale: 1.08 });

        const intro = gsap
          .timeline({ paused: true, defaults: { ease: motion.ease } })
          .to("[data-line]", { yPercent: 0, duration: 1.3, stagger: 0.1 }, 0)
          .to("[data-hero-fade]", { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.35)
          .to("[data-hero-media]", { autoAlpha: 1, scale: 1, duration: 1.8 }, 0.1)
          .to(control, { intro: 1, duration: 2, ease: "power3.out" }, 0);

        const off = onIntroReady(() => intro.play());

        // Leaving the hero: copy drifts up and fades, the 3D scene tumbles away.
        gsap
          .timeline({
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
          })
          .to("[data-hero-copy]", { yPercent: -18, autoAlpha: 0.15, ease: "none" }, 0)
          .to(control, { scroll: 1, ease: "none" }, 0)
          .to("[data-hero-glow]", { yPercent: 30, ease: "none" }, 0);

        // Bouncing scroll hint.
        gsap.to("[data-scroll-arrow]", { y: 4, repeat: -1, yoyo: true, duration: 0.8, ease: "sine.inOut" });

        return () => off();
      });

      mm.add(motion.reduce, () => {
        control.intro = 1;
      });
    },
    { scope: root },
  );

  return (
    <Section settings={{ ...block.section, spacing: "none" }} className="overflow-hidden">
      <div ref={root} className="relative flex min-h-svh flex-col">
        <div
          data-hero-glow
          aria-hidden
          className="pointer-events-none absolute -left-[20%] -top-[30%] aspect-square w-[85vw] rounded-full bg-accent-deep/90 blur-[140px] md:w-[60vw]"
        />
        <div aria-hidden className="grain absolute inset-0" />

        {/* Visual: right half on desktop, behind the copy on mobile. */}
        {kind !== "none" && (
          <div
            data-hero-media
            className="absolute inset-0 opacity-60 md:left-[42%] md:opacity-100"
            aria-hidden={show3d}
          >
            {show3d ? (
              <HeroVisual control={control} modelUrl={kind === "model" ? media?.url : null} />
            ) : (
              media && (
                <div className="absolute inset-[12%_6%_14%_0] overflow-hidden rounded-2xl">
                  <MediaView media={media} priority sizes="(min-width: 768px) 58vw, 100vw" />
                </div>
              )
            )}
          </div>
        )}

        <Container className="relative z-10 flex flex-1 flex-col justify-center pb-28 pt-32 md:pb-24">
          <div data-hero-copy className="max-w-[54rem]">
            {block.eyebrow && (
              <p data-hero-fade className="font-mono text-[11px] uppercase tracking-tight text-[var(--muted-fg)] md:text-xs">
                ( {block.eyebrow} )
              </p>
            )}
            <h1 className="mt-5 text-h1 font-medium uppercase">
              {headline.map((line, i) => (
                <span key={i} className="block overflow-hidden pb-[0.06em]">
                  <span data-line className="block">
                    {line}
                  </span>
                </span>
              ))}
            </h1>
            {block.intro && (
              <p data-hero-fade className="mt-6 max-w-md text-lead text-[var(--muted-fg)]">
                {block.intro}
              </p>
            )}
            <div data-hero-fade className="mt-9 flex flex-wrap gap-3">
              {block.primaryCta?.href && block.primaryCta.label && (
                <RollButton href={block.primaryCta.href} label={block.primaryCta.label} />
              )}
              {block.secondaryCta?.href && block.secondaryCta.label && (
                <RollButton href={block.secondaryCta.href} label={block.secondaryCta.label} variant="ghost" />
              )}
            </div>
          </div>
        </Container>

        <Container className="absolute inset-x-0 bottom-6 z-10 flex items-end justify-between font-mono text-[11px] uppercase text-[var(--muted-fg)] md:bottom-8">
          <span data-hero-fade className="flex items-center gap-2">
            {block.footnoteLeft}
            <span data-scroll-arrow aria-hidden>
              ↓
            </span>
          </span>
          {block.showClock && (
            <span data-hero-fade className="text-right">
              {location && <span className="mr-2">{location}</span>}
              <Clock timeZone={timezone} showOffset />
            </span>
          )}
        </Container>
      </div>
    </Section>
  );
}
