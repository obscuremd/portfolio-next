"use client";

import { useRef, type ReactNode } from "react";
import { gsap, motion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cx } from "@/lib/utils";

/**
 * Seamless infinite marquee. The row is rendered twice and slid by -50%.
 * Scrolling speeds it up in the scroll direction, then it eases back to cruise.
 */
export function Marquee({
  children,
  speed = 40,
  className,
  pauseOnHover = false,
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
  pauseOnHover?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        const loop = gsap.to(track.current, { xPercent: -50, ease: "none", duration: speed, repeat: -1 });
        // Start deep into the repeats so reversing never hits time 0.
        loop.totalTime(loop.duration() * 500);

        let direction = 1;
        const settle = gsap.delayedCall(0.25, () => {
          gsap.to(loop, { timeScale: direction, duration: 1.2, ease: "power2.out", overwrite: true });
        });
        const st = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            direction = self.direction;
            const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(self.getVelocity()) / 350);
            gsap.to(loop, { timeScale: boost * direction, duration: 0.25, overwrite: true });
            settle.restart(true);
          },
        });

        const host = root.current!;
        const pause = () => pauseOnHover && gsap.to(loop, { timeScale: 0, duration: 0.6, overwrite: true });
        const resume = () => pauseOnHover && gsap.to(loop, { timeScale: direction, duration: 0.6, overwrite: true });
        host.addEventListener("pointerenter", pause);
        host.addEventListener("pointerleave", resume);

        return () => {
          st.kill();
          settle.kill();
          host.removeEventListener("pointerenter", pause);
          host.removeEventListener("pointerleave", resume);
        };
      });
    },
    { scope: root, dependencies: [speed] },
  );

  return (
    <div
      ref={root}
      className={cx("overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]", className)}
    >
      <div ref={track} className="flex w-max">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
