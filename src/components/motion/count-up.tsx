"use client";

import { useRef } from "react";
import { gsap, motion, useGSAP } from "@/lib/gsap";

/**
 * Counts every number inside a string up from zero when it scrolls into view:
 * "60%", "3+", "35–50%" all keep their symbols. Server HTML shows the final
 * value, so there's no layout jump and no flash without JS.
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const parts = value.split(/(\d+(?:\.\d+)?)/);
      const numbers = parts.map((p, i) => (i % 2 ? Number(p) : null));
      if (!numbers.some((n) => n !== null)) return;

      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        const state = { t: 0 };
        const render = () => {
          ref.current!.textContent = parts
            .map((p, i) => {
              const n = numbers[i];
              if (n === null) return p;
              const decimals = p.includes(".") ? p.split(".")[1].length : 0;
              return (n * state.t).toFixed(decimals);
            })
            .join("");
        };
        render();
        gsap.to(state, {
          t: 1,
          duration: 1.8,
          ease: "power3.out",
          onUpdate: render,
          scrollTrigger: { trigger: ref.current, start: "top 90%", toggleActions: "play none none none" },
        });
        return () => {
          if (ref.current) ref.current.textContent = value;
        };
      });
    },
    { scope: ref, dependencies: [value] },
  );

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
