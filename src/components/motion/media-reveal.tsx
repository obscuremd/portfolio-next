"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, motion, useGSAP } from "@/lib/gsap";
import { cx } from "@/lib/utils";

/**
 * Wraps media: a clip-path wipe from the bottom on enter, the inner layer
 * scaling from 1.2 to 1, then an optional scrubbed parallax drift while it
 * crosses the viewport.
 */
export function MediaReveal({
  children,
  className,
  parallax = 10,
  reveal = true,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  parallax?: number;
  reveal?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        if (reveal) {
          gsap
            .timeline({ scrollTrigger: { trigger: root.current, start: "top 90%", toggleActions: "play none none none" } })
            .fromTo(
              root.current,
              { clipPath: "inset(18% 6% 0% 6% round 12px)" },
              { clipPath: "inset(0% 0% 0% 0% round 12px)", duration: 1.4, ease: motion.ease },
            )
            .from(inner.current, { scale: 1.25, duration: 1.6, ease: motion.ease }, 0);
        }
        if (parallax) {
          gsap.fromTo(
            inner.current,
            { yPercent: -parallax / 2 },
            {
              yPercent: parallax / 2,
              ease: "none",
              scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        }
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={cx("relative overflow-hidden", className)} style={style}>
      <div ref={inner} className={cx("absolute inset-x-0", parallax ? "-inset-y-[8%]" : "inset-y-0")}>
        {children}
      </div>
    </div>
  );
}
