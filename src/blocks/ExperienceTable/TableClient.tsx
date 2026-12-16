"use client";

import { useRef, useState, type MouseEvent } from "react";
import { RevealText } from "@/components/motion/reveal-text";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { gsap, motion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cx } from "@/lib/utils";
import type { Experience, ExperienceTableBlock } from "@/content/types";

type Row = {
  key: string;
  cols: [string, string, string];
  stack?: string[];
  highlights?: string[];
  muted?: boolean;
};

/** Which edge the pointer crossed: fills wipe in from there and out the same way. */
function edge(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return e.clientY - r.top < r.height / 2 ? "top" : "bottom";
}

function TableRow({ row, index }: { row: Row; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const [open, setOpen] = useState(false);
  const { contextSafe } = useGSAP({ scope: ref });
  const expandable = Boolean(row.highlights?.length || row.stack?.length);

  const enter = contextSafe((e: MouseEvent<HTMLElement>) => {
    if (row.muted) return;
    gsap.set("[data-fill]", { transformOrigin: `center ${edge(e)}` });
    gsap.to("[data-fill]", { scaleY: 1, duration: 0.5, ease: motion.ease, overwrite: true });
    gsap.to("[data-row-text]", { color: "var(--ink)", duration: 0.3, overwrite: true });
  });
  const leave = contextSafe((e: MouseEvent<HTMLElement>) => {
    if (row.muted) return;
    gsap.set("[data-fill]", { transformOrigin: `center ${edge(e)}` });
    gsap.to("[data-fill]", { scaleY: 0, duration: 0.45, ease: motion.ease, overwrite: true });
    gsap.to("[data-row-text]", { color: "var(--fg)", duration: 0.3, overwrite: true });
  });

  const toggle = contextSafe(() => {
    if (!expandable) return;
    const next = !open;
    setOpen(next);
    gsap.to("[data-panel]", {
      height: next ? "auto" : 0,
      duration: 0.8,
      ease: motion.easeInOut,
      onComplete: () => ScrollTrigger.refresh(),
    });
    if (next) gsap.fromTo("[data-hl]", { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.06, duration: 0.7, delay: 0.15 });
    gsap.to("[data-plus]", { rotate: next ? 45 : 0, duration: 0.5, ease: motion.ease });
  });

  return (
    <li ref={ref} data-row className="relative border-t border-[var(--line)]">
      <button
        type="button"
        onMouseEnter={enter}
        onMouseLeave={leave}
        onClick={toggle}
        aria-expanded={expandable ? open : undefined}
        disabled={!expandable}
        className={cx(
          "relative grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 px-2 py-4 text-left md:grid-cols-[1.2fr_1.6fr_1fr_auto] md:py-5",
          row.muted ? "cursor-default text-[var(--muted-fg)]" : "cursor-pointer",
        )}
      >
        <span data-fill aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-accent" />
        <span data-row-text className="relative text-base md:text-lg">
          {row.cols[0]}
        </span>
        <span data-row-text className="relative hidden md:block">
          {row.cols[1]}
        </span>
        <span data-row-text className="relative hidden font-mono text-xs uppercase md:block">
          {row.cols[2]}
        </span>
        <span data-row-text className="relative font-mono text-sm">
          {expandable ? (
            <span data-plus className="inline-block">
              +
            </span>
          ) : (
            String(index + 1).padStart(2, "0")
          )}
        </span>
        <span data-row-text className="relative col-span-2 text-sm text-[var(--muted-fg)] md:hidden">
          {row.cols[1]} · {row.cols[2]}
        </span>
      </button>
      {expandable && (
        <div data-panel className="h-0 overflow-hidden">
          {!!row.stack?.length && (
            <ul data-hl className="flex flex-wrap gap-1.5 px-2 pt-2 md:pl-[calc(1.2/4.8*100%)]" aria-label="Stack">
              {row.stack.map((t) => (
                <li key={t} className="rounded-full border border-[var(--line)] px-2.5 py-1 font-mono text-[10px] uppercase">
                  {t}
                </li>
              ))}
            </ul>
          )}
          <ul className="grid gap-x-10 gap-y-3 px-2 pb-8 pt-4 md:grid-cols-2 md:pl-[calc(1.2/4.8*100%)]">
            {(row.highlights ?? []).map((h) => (
              <li data-hl key={h} className="flex gap-3 text-[15px] leading-relaxed text-[var(--muted-fg)]">
                <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                {h}
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

export function TableClient({
  block,
  experience,
  studies,
}: {
  block: ExperienceTableBlock;
  experience: Experience[];
  studies: { school: string; detail?: string | null }[];
}) {
  const list = useRef<HTMLUListElement>(null);
  const rows: Row[] = [
    ...experience.map((e) => ({
      key: e.company,
      cols: [e.company, e.role, e.period] as [string, string, string],
      stack: e.stack ?? [],
      highlights: e.highlights?.map((h) => h.text) ?? [],
    })),
    ...(block.includeStudies
      ? studies.map((s) => ({
          key: s.school,
          cols: [s.school, (s.detail ?? "").replace(/\.$/, ""), "Studies"] as [string, string, string],
          muted: true,
        }))
      : []),
  ];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        gsap.from("[data-row]", {
          y: 30,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.06,
          ease: motion.ease,
          scrollTrigger: { trigger: list.current, start: "top 85%", toggleActions: "play none none none" },
        });
      });
    },
    { scope: list },
  );

  return (
    <Section settings={block.section}>
      <Container>
        {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
        {block.heading && (
          <RevealText as="h2" className="mt-4 text-h2 font-medium">
            {block.heading}
            <span className="text-accent">*</span>
          </RevealText>
        )}
        {block.footnote && <p className="mt-3 font-mono text-[11px] uppercase text-accent">{block.footnote}</p>}
        <div className="mt-12 hidden grid-cols-[1.2fr_1.6fr_1fr_auto] gap-x-6 px-2 pb-3 font-mono text-[10px] uppercase text-[var(--muted-fg)] md:grid">
          <span>Company</span>
          <span>Role</span>
          <span>Period</span>
          <span>More</span>
        </div>
        <ul ref={list} className="mt-6 border-b border-[var(--line)] md:mt-0">
          {rows.map((row, i) => (
            <TableRow key={row.key} row={row} index={i} />
          ))}
        </ul>
      </Container>
    </Section>
  );
}
