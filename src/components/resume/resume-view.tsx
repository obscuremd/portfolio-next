"use client";

import { useEffect, useRef, useState } from "react";
import { RollButton } from "@/components/ui/roll-button";
import { gsap, motion, useGSAP } from "@/lib/gsap";
import { onIntroReady } from "@/lib/intro";
import type { ResumeData } from "@/lib/resume";
import { inkLines, printResume, resumeFileName } from "./print";
import { ResumeSheet } from "./resume-sheet";

/**
 * /resume: the sheet on the dark page, printed in as you arrive. Save as PDF
 * opens the print dialog; Cmd/Ctrl+P on this page prints just the résumé too.
 */
export function ResumeView({ r }: { r: ResumeData }) {
  const root = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  // Make a plain Cmd/Ctrl+P print the résumé rather than the whole page.
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.print = "resume";
    return () => {
      delete html.dataset.print;
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        const sheet = root.current!.querySelector<HTMLElement>("[data-paper]")!;
        const ease = gsap.parseEase("power2.inOut");
        const duration = 2.6;

        // Built paused, played once the preloader has lifted.
        const tl = gsap.timeline({
          paused: true,
          delay: 0.15,
          defaults: { ease: motion.ease },
        });
        tl.fromTo("[data-bar] > *", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0)
          .fromTo("[data-slot]", { scaleX: 0 }, { scaleX: 1, duration: 1, ease: motion.easeInOut }, 0.1)
          .fromTo(sheet, { y: -24 }, { y: 0, duration, ease }, 0.7)
          .fromTo(
            sheet,
            { clipPath: "inset(0% 0% 100% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration,
              ease,
              clearProps: "clipPath",
            },
            0.7,
          );
        inkLines(tl, sheet, { duration, ease, at: 0.7 });
        tl.progress(0.0001).progress(0); // apply the start states now, before the first paint

        return onIntroReady(() => tl.play());
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(r.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${r.email}`;
    }
  };

  return (
    <div ref={root} className="mx-auto w-full max-w-[794px]">
      <div data-bar className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-tight text-[var(--muted-fg)] md:text-xs">( Résumé )</p>
          <p className="mt-3 text-[15px] text-[var(--muted-fg)]">One page, A4. Save as PDF opens the print dialog.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <RollButton onClick={() => printResume(resumeFileName(r.name))} label="Save as PDF" arrow={false} />
          <RollButton onClick={copy} label={copied ? "Copied" : "Copy email"} variant="ghost" arrow={false} />
        </div>
      </div>

      {/* The printer's slot; the sheet comes out from under it. */}
      <div
        data-slot
        className="relative z-10 mt-10 h-2 rounded-full bg-black shadow-[inset_0_2px_3px_rgba(0,0,0,0.9)] ring-1 ring-white/12 md:-mx-3"
      />
      <div className="-mt-1 [filter:drop-shadow(0_30px_60px_rgba(0,0,0,0.55))]">
        <div data-paper className="overflow-hidden rounded-b-[3px]">
          <ResumeSheet r={r} />
        </div>
      </div>
      <p className="mt-6 text-center font-mono text-[11px] uppercase tracking-tight text-[var(--muted-fg)]">
        In the dialog, pick Save as PDF. The links stay clickable.
      </p>
    </div>
  );
}
