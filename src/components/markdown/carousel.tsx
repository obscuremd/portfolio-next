"use client";

import { type ReactNode, useRef, useState } from "react";
import { motion } from "@/lib/gsap";
import { cx } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Native scroll-snap carousel: swipe on touch, arrows or trackpad elsewhere.
 * Slides come in rendered from the server; this only moves them.
 */
export function Carousel({ slides, label, className }: { slides: ReactNode[]; label?: string; className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const total = slides.length;

  const step = () => {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return 0;
    const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
    return first.offsetWidth + gap;
  };

  const go = (to: number) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(total - 1, to));
    const reduce = window.matchMedia(motion.reduce).matches;
    el.scrollTo({ left: next * step(), behavior: reduce ? "auto" : "smooth" });
  };

  const onScroll = () => {
    const el = track.current;
    const s = step();
    if (!el || !s) return;
    // At the far end the last slide may not reach the left edge; count it as current.
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setIndex(atEnd ? total - 1 : Math.round(el.scrollLeft / s));
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className={className}>
      <div
        ref={track}
        onScroll={onScroll}
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto overscroll-x-contain px-5 [scrollbar-width:none] md:mx-0 md:scroll-px-0 md:gap-5 md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${total}`}
            className="w-[85%] shrink-0 snap-start md:w-[64%]"
          >
            {slide}
          </div>
        ))}
      </div>
      {total > 1 && (
        <div className="mt-5 flex items-center justify-between">
          <p className="font-mono text-[11px] tabular-nums text-[var(--muted-fg)]" aria-live="polite">
            {pad(index + 1)} / {pad(total)}
          </p>
          <div className="flex gap-2">
            {[
              { dir: -1, label: "Previous slide", glyph: "←", off: index === 0 },
              { dir: 1, label: "Next slide", glyph: "→", off: index >= total - 1 },
            ].map((b) => (
              <button
                key={b.dir}
                type="button"
                aria-label={b.label}
                disabled={b.off}
                onClick={() => go(index + b.dir)}
                className={cx(
                  "grid size-10 place-items-center rounded-full border border-[var(--line)] text-sm transition-colors",
                  "hover:border-[var(--fg)] disabled:opacity-30 disabled:hover:border-[var(--line)]",
                )}
              >
                {b.glyph}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
