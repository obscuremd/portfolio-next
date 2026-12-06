"use client";

import Image from "next/image";
import { useRef } from "react";
import { CountUp } from "@/components/motion/count-up";
import { RevealText } from "@/components/motion/reveal-text";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { Draggable, gsap, motion, useGSAP } from "@/lib/gsap";
import { asMedia, cx } from "@/lib/utils";
import type { ImpactRailBlock } from "@/payload-types";

/**
 * Draggable card rail with inertia (Draggable + InertiaPlugin). Cards sit on a
 * zig-zag and rise in with a stagger; the cursor turns into a DRAG disc.
 */
export function RailClient({ block }: { block: ImpactRailBlock }) {
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const items = block.items ?? [];
  const heading = block.heading ?? "";

  useGSAP(
    () => {
      const drag = Draggable.create(track.current, {
        type: "x",
        bounds: viewport.current,
        inertia: true,
        edgeResistance: 0.85,
        dragResistance: 0.05,
        zIndexBoost: false,
        onPress: () => gsap.to("[data-rail-card]", { scale: 0.97, duration: 0.4, ease: motion.ease }),
        onRelease: () => gsap.to("[data-rail-card]", { scale: 1, duration: 0.6, ease: motion.ease }),
      })[0];

      const onResize = () => drag.applyBounds(viewport.current!);
      window.addEventListener("resize", onResize);

      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        gsap.from("[data-rail-card]", {
          y: 90,
          autoAlpha: 0,
          duration: 1.2,
          stagger: 0.07,
          ease: motion.ease,
          scrollTrigger: { trigger: viewport.current, start: "top 85%", toggleActions: "play none none none" },
        });
      });

      return () => {
        window.removeEventListener("resize", onResize);
        drag.kill();
      };
    },
    { scope: root },
  );

  return (
    <Section settings={block.section} className="overflow-hidden">
      <div ref={root}>
        <Container className="text-center">
          {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
          {heading && (
            <RevealText as="h2" className="mx-auto mt-4 text-h2 font-medium">
              {heading}
              <span className="text-accent">*</span>
            </RevealText>
          )}
          {block.footnote && <p className="mt-3 font-mono text-[11px] uppercase text-accent">{block.footnote}</p>}
        </Container>

        <div
          ref={viewport}
          data-drag-rail
          data-cursor="Drag"
          data-cursor-style="circle"
          className="mt-14 px-5 pb-16 md:mt-20 md:px-10"
        >
          <div ref={track} className="flex w-max gap-4 md:gap-5">
            {items.map((item, i) => {
              const avatar = asMedia(item.avatar);
              return (
                <article
                  key={item.id ?? i}
                  data-rail-card
                  className={cx(
                    "flex w-[78vw] shrink-0 select-none flex-col justify-between rounded-xl bg-ink p-6 text-paper sm:w-[22rem] md:min-h-[17rem]",
                    i % 2 === 1 && "md:translate-y-16",
                  )}
                >
                  {item.kind === "quote" ? (
                    <p className="text-[15px] leading-relaxed text-paper/85">{item.quote}</p>
                  ) : (
                    <div>
                      <CountUp value={item.value ?? ""} className="text-stat font-medium" />
                      <p className="mt-3 text-[15px] leading-snug text-paper/75">{item.label}</p>
                    </div>
                  )}
                  <div className="mt-10 flex items-center gap-3">
                    {avatar?.url && (
                      <Image src={avatar.url} alt={avatar.alt} width={36} height={36} className="size-9 rounded-full object-cover" />
                    )}
                    <div className="font-mono text-[10px] uppercase leading-relaxed">
                      <p className="text-paper/80">{item.source}</p>
                      {item.sourceDetail && <p className="text-paper/45">{item.sourceDetail}</p>}
                    </div>
                    {item.kind === "quote" && <span className="ml-auto text-4xl leading-none text-paper/20">”</span>}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </Section>
  );
}
