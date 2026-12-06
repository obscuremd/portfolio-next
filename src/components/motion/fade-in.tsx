"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, motion, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Fades and lifts its direct children (or `[data-fade]` descendants) into view,
 * in batches, so a grid reveals row by row as you scroll.
 */
export function FadeIn({
  as = "div",
  children,
  className,
  y = 40,
  stagger = 0.08,
  selector,
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  y?: number;
  stagger?: number;
  selector?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        const items = selector
          ? gsap.utils.toArray<HTMLElement>(selector, ref.current)
          : (Array.from(ref.current!.children) as HTMLElement[]);
        gsap.set(items, { autoAlpha: 0, y });
        ScrollTrigger.batch(items, {
          start: "top 92%",
          onEnter: (batch) =>
            gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease: motion.ease, stagger, overwrite: true }),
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
