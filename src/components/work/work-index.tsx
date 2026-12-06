"use client";

import { useRef } from "react";
import { MediaView } from "@/components/media/media-view";
import { SmartLink } from "@/components/ui/smart-link";
import { gsap, motion, useGSAP } from "@/lib/gsap";
import { asMedia } from "@/lib/utils";
import type { Project } from "@/payload-types";
import { projectCursor, projectHref } from "./project-card";

/**
 * Archive list. On fine pointers a preview of the hovered project trails the
 * cursor, swapping covers with a vertical slide as you move between rows.
 */
export function WorkIndex({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${motion.fine} and ${motion.ok}`, () => {
        const el = preview.current!;
        gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0 });
        const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3" });
        const move = (e: PointerEvent) => {
          const r = root.current!.getBoundingClientRect();
          xTo(e.clientX - r.left);
          yTo(e.clientY - r.top);
        };
        root.current!.addEventListener("pointermove", move);
        return () => root.current?.removeEventListener("pointermove", move);
      });
      gsap.from("[data-row]", {
        autoAlpha: 0,
        y: 30,
        stagger: 0.05,
        duration: 1,
        scrollTrigger: { trigger: root.current, start: "top 85%", toggleActions: "play none none none" },
      });
    },
    { scope: root },
  );

  const show = contextSafe((i: number) => {
    if (!window.matchMedia(motion.fine).matches) return;
    gsap.to("[data-preview]", { autoAlpha: 1, scale: 1, duration: 0.5, ease: motion.ease });
    gsap.to("[data-preview-track]", { yPercent: -100 * i, duration: 0.7, ease: motion.easeInOut });
  });
  const hide = contextSafe(() => {
    gsap.to("[data-preview]", { autoAlpha: 0, scale: 0.6, duration: 0.4, ease: "power3.out" });
  });

  return (
    <div ref={root} className="relative" onPointerLeave={hide}>
      <div className="hidden grid-cols-12 gap-4 border-b border-[var(--line)] pb-3 font-mono text-[11px] uppercase text-[var(--muted-fg)] md:grid">
        <span className="col-span-5">Project</span>
        <span className="col-span-3">Client</span>
        <span className="col-span-3">Discipline</span>
        <span className="col-span-1 text-right">Year</span>
      </div>
      <ul>
        {projects.map((p, i) => (
          <li key={p.id} data-row>
            <SmartLink
              href={projectHref(p)}
              data-cursor={projectCursor(p)}
              onPointerEnter={() => show(i)}
              className="group grid grid-cols-12 items-baseline gap-4 border-b border-[var(--line)] py-5 transition-colors md:py-7"
            >
              <span className="col-span-12 text-h3 font-medium transition-transform duration-500 group-hover:translate-x-2 md:col-span-5">
                {p.title}
              </span>
              <span className="col-span-6 text-sm text-[var(--muted-fg)] md:col-span-3">{p.client || "Personal"}</span>
              <span className="col-span-4 font-mono text-[11px] uppercase text-[var(--muted-fg)] md:col-span-3">
                {(p.tags ?? []).slice(0, 2).join(" · ")}
              </span>
              <span className="col-span-2 text-right font-mono text-[11px] text-[var(--muted-fg)] md:col-span-1">{p.year}</span>
            </SmartLink>
          </li>
        ))}
      </ul>
      <div
        ref={preview}
        data-preview
        aria-hidden
        className="pointer-events-none invisible absolute left-0 top-0 z-10 hidden aspect-[4/3] w-[22vw] max-w-[360px] overflow-hidden rounded-lg bg-graphite md:block"
      >
        <div data-preview-track className="absolute inset-0">
          {projects.map((p, i) => (
            <div key={p.id} className="absolute inset-x-0 h-full" style={{ top: `${i * 100}%` }}>
              <MediaView
                media={asMedia(p.cover) ?? asMedia(p.coverVideo)}
                fallbackTitle={p.title}
                fallbackSubtitle={p.subtitle}
                sizes="360px"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
