"use client";

import { useRef } from "react";
import { gsap, motion, useGSAP } from "@/lib/gsap";

/**
 * One context cursor for the whole site. Any element with `data-cursor="Label"`
 * shows a pill that follows the pointer; `data-cursor-style="circle"` makes it
 * round (used by the drag rail). Fine pointers only.
 */
export function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${motion.fine} and ${motion.ok}`, () => {
      const node = el.current!;
      gsap.set(node, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });
      const xTo = gsap.quickTo(node, "x", { duration: 0.55, ease: "power3" });
      const yTo = gsap.quickTo(node, "y", { duration: 0.55, ease: "power3" });
      let current: string | null = null;

      const move = (e: PointerEvent) => {
        xTo(e.clientX);
        yTo(e.clientY);
      };
      const over = (e: PointerEvent) => {
        const target = (e.target as Element | null)?.closest<HTMLElement>("[data-cursor]");
        const next = target?.dataset.cursor || null;
        if (next === current) return;
        current = next;
        if (next) {
          text.current!.textContent = next;
          node.dataset.style = target?.dataset.cursorStyle ?? "pill";
          gsap.to(node, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "expo.out", overwrite: true });
        } else {
          gsap.to(node, { scale: 0, autoAlpha: 0, duration: 0.35, ease: "power3.out", overwrite: true });
        }
      };
      const hide = () => {
        current = null;
        gsap.to(node, { scale: 0, autoAlpha: 0, duration: 0.2, overwrite: true });
      };

      window.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerover", over);
      document.documentElement.addEventListener("pointerleave", hide);
      return () => {
        window.removeEventListener("pointermove", move);
        document.removeEventListener("pointerover", over);
        document.documentElement.removeEventListener("pointerleave", hide);
      };
    });
  });

  return (
    <div
      ref={el}
      aria-hidden
      data-style="pill"
      className="pointer-events-none fixed left-0 top-0 z-[70] grid place-items-center rounded-full bg-ink font-mono text-[10px] uppercase tracking-tight text-paper opacity-0 shadow-[0_0_0_1px_rgb(255_255_255/0.08)] data-[style=circle]:size-20 data-[style=pill]:h-8 data-[style=pill]:px-3.5"
    >
      <span ref={text} className="whitespace-nowrap" />
    </div>
  );
}
