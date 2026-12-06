"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Flip, gsap, motion, useGSAP } from "@/lib/gsap";
import { cx } from "@/lib/utils";
import type { Lab } from "@/payload-types";
import { LabCard } from "./lab-card";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "game", label: "Games" },
  { id: "app", label: "Apps" },
  { id: "experiment", label: "Experiments" },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

/** Filter tabs; the grid re-flows with GSAP Flip so cards glide to their new slots. */
export function LabBrowser({ items }: { items: Lab[] }) {
  const root = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const counts = Object.fromEntries(
    FILTERS.map((f) => [f.id, f.id === "all" ? items.length : items.filter((i) => i.kind === f.id).length]),
  ) as Record<Filter, number>;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        gsap.from("[data-lab-item]", { autoAlpha: 0, y: 40, stagger: 0.07, duration: 1.1, delay: 0.3 });
        gsap.from("[data-tab]", { autoAlpha: 0, y: 12, stagger: 0.05, duration: 0.8, delay: 0.2 });
      });
    },
    { scope: root },
  );

  const choose = (f: Filter) => {
    if (f === filter) return;
    flipState.current = Flip.getState("[data-lab-item], [data-tab-pill]");
    setFilter(f);
  };

  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    if (window.matchMedia(motion.reduce).matches) return;
    Flip.from(state, {
      duration: 0.8,
      ease: motion.easeInOut,
      absolute: true,
      scale: true,
      nested: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.7, delay: 0.2 }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.92, duration: 0.4 }),
    });
  }, [filter]);

  return (
    <div ref={root}>
      <div role="tablist" aria-label="Filter the lab" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const on = f.id === filter;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={on}
              data-tab
              disabled={!counts[f.id]}
              onClick={() => choose(f.id)}
              className={cx(
                "relative isolate rounded-md border border-[var(--line)] px-4 py-2.5 font-mono text-[11px] uppercase transition-colors disabled:opacity-35",
                on ? "text-[var(--bg)]" : "text-[var(--fg)] hover:border-[var(--fg)]",
              )}
            >
              {on && <span data-tab-pill data-flip-id="lab-pill" className="absolute inset-0 -z-10 rounded-md bg-[var(--fg)]" />}
              {f.label} <span className="opacity-50">({counts[f.id]})</span>
            </button>
          );
        })}
      </div>

      <div className="mt-12 grid gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            data-lab-item
            data-flip-id={`lab-${item.id}`}
            className={cx(filter !== "all" && item.kind !== filter && "hidden")}
          >
            <LabCard item={item} />
          </div>
        ))}
      </div>
    </div>
  );
}
