"use client";

import { useRef, useState } from "react";
import { MediaView } from "@/components/media/media-view";
import { RevealText } from "@/components/motion/reveal-text";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { SmartLink } from "@/components/ui/smart-link";
import { gsap, motion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cx } from "@/lib/utils";
import type { Media, ServicesBlock } from "@/content/types";

export type Service = {
  title: string;
  tool: string | null;
  body: string | null;
  deliverables: string[];
  href: string | null;
  project: { title: string; subtitle: string | null; cover: Media | null } | null;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * What I do: the heading and a project preview on the left, a numbered list
 * of services on the right. Hovering a service, or scrolling it past the
 * middle of the screen, wipes its project's cover into the preview. On a
 * phone each row carries its own thumbnail instead.
 */
export function ServicesClient({ block, items }: { block: ServicesBlock; items: Service[] }) {
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef(-1);
  const depth = useRef(1);
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const current = items[active];

  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-svc]");
      // The row crossing the middle of the screen drives the preview.
      rows.forEach((row, i) =>
        ScrollTrigger.create({
          trigger: row,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(i),
        }),
      );

      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        // Each rule draws across, then the row's text rises in under it.
        rows.forEach((row) =>
          gsap
            .timeline({ scrollTrigger: { trigger: row, start: "top 88%", once: true } })
            .fromTo(
              row.querySelector("[data-svc-line]"),
              { scaleX: 0 },
              { scaleX: 1, duration: 1.1, ease: motion.easeInOut, transformOrigin: "left center" },
            )
            .fromTo(
              row.querySelectorAll("[data-svc-in]"),
              { autoAlpha: 0, y: 28 },
              { autoAlpha: 1, y: 0, duration: 1, ease: motion.ease, stagger: 0.06 },
              0.15,
            ),
        );
        gsap.fromTo(
          "[data-svc-frame]",
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.3,
            ease: motion.easeInOut,
            scrollTrigger: { trigger: "[data-svc-frame]", start: "top 88%", once: true },
          },
        );
      });
    },
    { scope: root },
  );

  // Wipe the active project's cover up over the last one.
  useGSAP(
    () => {
      const el = root.current?.querySelector<HTMLElement>(`[data-shot="${active}"]`);
      if (!el || shown.current === active) return;
      const first = shown.current < 0;
      shown.current = active;
      el.style.zIndex = String(++depth.current);
      gsap.set(el, { autoAlpha: 1 });
      if (first || !window.matchMedia(motion.ok).matches) return;
      gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: motion.ease, overwrite: true });
      gsap.fromTo(el.firstElementChild, { scale: 1.15 }, { scale: 1, duration: 1.3, ease: motion.ease, overwrite: true });
      gsap.fromTo("[data-cap] > *", { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: motion.ease, stagger: 0.05, overwrite: true });
    },
    { scope: root, dependencies: [active] },
  );

  return (
    <Section settings={block.section}>
      <Container>
        <div ref={root} className="grid gap-y-12 md:grid-cols-12 md:gap-x-10">
          <div className="md:sticky md:top-28 md:col-span-5 md:self-start">
            {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
            {block.heading && (
              <RevealText as="h2" className="mt-4 text-h2 font-medium">
                {block.heading}
              </RevealText>
            )}
            {block.intro && <p className="mt-5 max-w-md text-[var(--muted-fg)]">{block.intro}</p>}

            <div className="mt-10 hidden md:block">
              <div
                data-svc-frame
                className="relative aspect-[16/10] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)]"
              >
                {items.map((s, i) => (
                  <div key={s.title} data-shot={i} className={cx("absolute inset-0", i !== 0 && "invisible")}>
                    <div className="absolute inset-0">
                      <MediaView media={s.project?.cover} fallbackTitle={s.title} sizes="(min-width: 768px) 40vw, 1px" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <p data-cap className="flex min-w-0 items-baseline gap-2 overflow-hidden">
                  <span className="shrink-0 font-medium">{current?.project?.title ?? current?.title}</span>
                  {current?.project?.subtitle && (
                    <span className="truncate text-sm text-[var(--muted-fg)]">{current.project.subtitle}</span>
                  )}
                </p>
                <span className="shrink-0 font-mono text-[11px] uppercase text-[var(--muted-fg)]">
                  {pad(active + 1)} / {pad(items.length)}
                </span>
              </div>
            </div>
          </div>

          <ol onMouseLeave={() => setHover(null)} className="border-b border-[var(--line)] md:col-span-7">
            {items.map((s, i) => {
              const row = (
                <>
                  <span
                    data-svc-in
                    className={cx(
                      "col-start-1 row-span-4 pt-2 font-mono text-[11px] transition-colors duration-500",
                      active === i ? "text-accent" : "text-[var(--muted-fg)]",
                    )}
                  >
                    {pad(i + 1)}
                  </span>
                  <div data-svc-in className="col-start-2">
                    <h3 className="text-h3 font-medium transition-transform duration-500 group-hover:translate-x-1.5">{s.title}</h3>
                    {s.tool && <p className="mt-1.5 font-mono text-[10px] uppercase tracking-tight text-[var(--muted-fg)] md:text-[11px]">{s.tool}</p>}
                  </div>
                  {s.body && (
                    <p data-svc-in className="col-start-2 mt-3 max-w-[54ch] text-[15px] leading-relaxed text-[var(--muted-fg)]">
                      {s.body}
                    </p>
                  )}
                  {s.deliverables.length > 0 && (
                    <ul
                      data-svc-in
                      aria-label="What you get"
                      className="col-start-2 mt-4 flex flex-wrap gap-1.5 lg:col-start-3 lg:row-span-4 lg:row-start-1 lg:mt-0 lg:flex-col lg:gap-2 lg:border-l lg:border-[var(--line)] lg:pl-5 lg:pt-2.5"
                    >
                      {s.deliverables.map((d) => (
                        <li
                          key={d}
                          className="rounded-full border border-[var(--line)] px-2.5 py-1 font-mono text-[10px] uppercase leading-none tracking-tight lg:rounded-none lg:border-0 lg:p-0 lg:leading-tight"
                        >
                          {d}
                        </li>
                      ))}
                    </ul>
                  )}
                  {s.project && s.href && (
                    <p data-svc-in className="col-start-2 mt-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-tight">
                      <span className="relative h-9 w-14 shrink-0 overflow-hidden rounded-[4px] border border-[var(--line)] md:hidden">
                        <MediaView media={s.project.cover} fallbackTitle={s.project.title} sizes="56px" />
                      </span>
                      <span className="text-[var(--muted-fg)] transition-colors duration-300 group-hover:text-[var(--fg)]">
                        See {s.project.title}
                      </span>
                      <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1">
                        →
                      </span>
                    </p>
                  )}
                </>
              );
              const cls = cx(
                "group grid grid-cols-[2.25rem_1fr] gap-x-3 py-7 transition-opacity duration-500 md:grid-cols-[3rem_1fr] md:py-8 lg:grid-cols-[3rem_1fr_12rem] lg:gap-x-6",
                hover !== null && hover !== i && "opacity-40",
              );
              return (
                <li key={s.title} data-svc className="relative" onMouseEnter={() => {
                    setHover(i);
                    setActive(i);
                  }}>
                  <span data-svc-line aria-hidden className="absolute inset-x-0 top-0 h-px bg-[var(--line)]" />
                  {s.href ? (
                    <SmartLink
                      href={s.href}
                      onFocus={() => setActive(i)}
                      data-cursor={s.project ? `See ${s.project.title}` : "See the work"}
                      className={cls}
                    >
                      {row}
                    </SmartLink>
                  ) : (
                    <div className={cls}>{row}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
