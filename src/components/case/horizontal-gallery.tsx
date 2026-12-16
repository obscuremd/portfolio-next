"use client";

import { useRef } from "react";
import { MediaView } from "@/components/media/media-view";
import { gsap, motion, useGSAP } from "@/lib/gsap";
import type { Media } from "@/content/types";

/**
 * Desktop: the section pins and vertical scroll drives the strip sideways,
 * each frame easing its image against the movement. Mobile: a plain stack.
 */
export function HorizontalGallery({ images, title }: { images: Media[]; title: string }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`(min-width: 768px) and ${motion.ok}`, () => {
        const distance = () => track.current!.scrollWidth - window.innerWidth;
        const tween = gsap.to(track.current, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-shot-inner]").forEach((inner) => {
          gsap.fromTo(
            inner,
            { xPercent: -8 },
            {
              xPercent: 8,
              ease: "none",
              scrollTrigger: {
                trigger: inner.parentElement,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });
        gsap.to("[data-progress]", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
      });
    },
    { scope: root },
  );

  if (!images.length) return null;

  return (
    <div ref={root} className="relative overflow-hidden md:h-svh">
      <div className="flex h-full flex-col justify-center gap-8 py-16 md:py-0">
        <div ref={track} className="flex flex-col gap-4 px-5 md:w-max md:flex-row md:gap-6 md:px-10">
          {images.map((m, i) => {
            const ratio = m.width && m.height ? m.width / m.height : 16 / 10;
            return (
              <figure
                key={m.url}
                className="relative shrink-0 overflow-hidden rounded-xl bg-graphite md:h-[68svh]"
                style={{ aspectRatio: ratio }}
              >
                <div data-shot-inner className="absolute -inset-x-[10%] inset-y-0">
                  <MediaView media={m} fallbackTitle={`${title} ${i + 1}`} sizes="(min-width: 768px) 70vw, 100vw" />
                </div>
              </figure>
            );
          })}
        </div>
        <div className="mx-5 hidden h-px bg-[var(--line)] md:mx-10 md:block">
          <div data-progress className="h-px origin-left scale-x-0 bg-[var(--fg)]" />
        </div>
      </div>
    </div>
  );
}
