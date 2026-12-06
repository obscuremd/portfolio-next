"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, motion, SplitText, useGSAP } from "@/lib/gsap";

/**
 * Splits text into masked lines (or words/chars) and slides them up when the
 * element scrolls into view. `scrub` ties the reveal to scroll position instead.
 * `immediate` plays on mount (used under the hero, which controls its own timing).
 */
export function RevealText({
  as = "div",
  children,
  className,
  type = "lines",
  delay = 0,
  stagger,
  scrub = false,
  start = "top 88%",
  immediate = false,
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  type?: "lines" | "words" | "chars";
  delay?: number;
  stagger?: number;
  scrub?: boolean;
  start?: string;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        SplitText.create(ref.current, {
          type: type === "chars" ? "words,chars" : type,
          mask: type,
          autoSplit: true,
          onSplit: (self) => {
            const targets = self[type];
            return gsap.from(targets, {
              yPercent: 115,
              rotate: type === "chars" ? 6 : 0,
              duration: motion.reveal,
              delay,
              stagger: stagger ?? (type === "chars" ? 0.02 : type === "words" ? 0.03 : motion.stagger),
              ease: scrub ? "none" : motion.ease,
              scrollTrigger: immediate
                ? undefined
                : scrub
                  ? { trigger: ref.current, start: "top 95%", end: "top 45%", scrub: 1 }
                  : { trigger: ref.current, start, toggleActions: "play none none none" },
            });
          },
        });
      });
    },
    { scope: ref },
  );

  const Tag = as;
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
