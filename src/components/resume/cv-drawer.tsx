"use client";

import { useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/providers/transition";
import { RollButton } from "@/components/ui/roll-button";
import { gsap, motion, useGSAP } from "@/lib/gsap";
import { onIntroReady } from "@/lib/intro";
import type { ResumeData } from "@/lib/resume";
import { download, inkLines, lineFeed } from "./print";
import { ResumeSheet } from "./resume-sheet";

const A4 = { w: 794, h: 1123 };
/** The sheet sits this far inside the printer before it prints, so its top edge peeks out. */
const PEEK = 14;

type Phase = "idle" | "printing" | "done";

const STATUS = {
  idle: "Loading paper…",
  printing: "Warming up…",
  done: "Printed · A4, one page",
  saved: "Saved · Check your downloads",
};

/**
 * A green sheet of paper tucked into the right edge of every page. Clicking
 * it opens a drawer with a flat printer that feeds the résumé out line by
 * line straight away; the Print button then downloads it as a PDF.
 */
export function CvDrawer({ r }: { r: ResumeData }) {
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const feed = useRef<gsap.core.Timeline | null>(null);
  const blink = useRef<gsap.core.Tween | null>(null);
  const autoStart = useRef<gsap.core.Tween | null>(null);
  const prints = useRef(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [status, setStatus] = useState(STATUS.idle);
  const [saved, setSaved] = useState(false);
  const [scale, setScale] = useState(0.5);
  const lenis = useLenis();
  const onResume = pathname === "/resume";

  // Fit the A4 sheet to whatever room the drawer has.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.max(0.2, Math.min(width / A4.w, (height - 12) / A4.h)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [onResume]);

  // The tab slides in once the intro is out of the way.
  useGSAP(
    () => {
      if (onResume) return;
      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        // Slide in, then peek out once so it gets noticed.
        const enter = gsap
          .timeline({ paused: true, delay: 0.9 })
          .fromTo("[data-cv-tab]", { x: 80 }, { x: 0, duration: 1.2, ease: motion.ease })
          .to("[data-cv-tab]", { x: -14, duration: 0.5, ease: "power3.out" }, 2)
          .to("[data-cv-tab]", { x: 0, duration: 0.9, ease: "elastic.out(1, 0.6)" }, 2.6);
        enter.progress(0.0001).progress(0);
        return onIntroReady(() => enter.play());
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [onResume] },
  );

  // Handlers look elements up inside this component only.
  const $ = (selector: string) => root.current?.querySelectorAll(selector) ?? [];

  // Stop the feed if the drawer goes away mid-print.
  useEffect(
    () => () => {
      feed.current?.kill();
      blink.current?.kill();
      autoStart.current?.kill();
    },
    [],
  );

  const open = () => {
    const d = dialog.current;
    if (!d || d.open) return;
    d.showModal();
    lenis?.stop();
    setSaved(false);
    if (window.matchMedia(motion.reduce).matches) {
      gsap.set(paper.current, { yPercent: 0, y: 0 });
      setPhase("done");
      setStatus(STATUS.done);
      return;
    }
    // Paper back in the printer; it starts feeding as the drawer settles.
    gsap.set(paper.current, { yPercent: 100, y: -PEEK });
    setPhase("idle");
    setStatus(STATUS.idle);
    gsap
      .timeline({ defaults: { ease: motion.ease } })
      .fromTo($("[data-cv-overlay]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "power2.out" }, 0)
      .fromTo($("[data-cv-panel]"), { xPercent: 100 }, { xPercent: 0, duration: 1 }, 0)
      .fromTo($("[data-cv-rise]"), { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.07 }, 0.25);
    autoStart.current?.kill();
    autoStart.current = gsap.delayedCall(0.4, feedOut);
  };

  const stopBlink = () => {
    blink.current?.kill();
    blink.current = null;
    gsap.set($("[data-cv-led]"), { opacity: 1 });
  };

  const reset = () => {
    feed.current?.kill();
    feed.current = null;
    stopBlink();
    setPhase("idle");
    setStatus(STATUS.idle);
  };

  /** Close straight away, e.g. before leaving for /resume. */
  const closeNow = () => {
    autoStart.current?.kill();
    dialog.current?.close();
    lenis?.start();
    if (phase === "printing") reset();
  };

  const close = () => {
    const d = dialog.current;
    if (!d?.open) return;
    if (window.matchMedia(motion.reduce).matches) return closeNow();
    gsap
      .timeline({ onComplete: closeNow })
      .to($("[data-cv-panel]"), { xPercent: 100, duration: 0.65, ease: "power3.in" }, 0)
      .to($("[data-cv-overlay]"), { autoAlpha: 0, duration: 0.45, ease: "power2.in" }, 0.2);
  };

  /** Feed the sheet out of the printer, line by line. */
  const feedOut = () => {
    if (!paper.current || !sheet.current) return;

    // The second time round, skip the warm-up and feed faster.
    const again = prints.current++ > 0;
    const duration = again ? 2.2 : 3;
    const start = again ? 0.2 : 0.6;
    const ease = lineFeed(again ? 10 : 14);

    setPhase("printing");
    setStatus(again ? "Printing…" : STATUS.printing);
    feed.current?.kill();
    blink.current?.kill();
    // The light blinks while it works.
    blink.current = gsap.fromTo(
      $("[data-cv-led]"),
      { opacity: 1 },
      { opacity: 0.15, duration: 0.18, repeat: -1, yoyo: true, ease: "none" },
    );
    const tl = gsap.timeline({
      onComplete: () => {
        stopBlink();
        setPhase("done");
        setStatus(STATUS.done);
      },
    });
    feed.current = tl;
    tl.set(paper.current, { yPercent: 100, y: -PEEK }, 0)
      .add(() => setStatus("Printing…"), start)
      .to(paper.current, { yPercent: 0, y: 0, duration, ease }, start);
    // Each line inks in as it clears the slot.
    inkLines(tl, sheet.current, { duration, ease, at: start });
  };

  /** Print = download the PDF. Pressed mid-feed, the sheet finishes at once. */
  const print = () => {
    if (feed.current?.isActive()) feed.current.progress(1);
    download(r.pdf.href, r.pdf.fileName);
    setSaved(true);
    setStatus(STATUS.saved);
  };

  // Esc animates out instead of snapping shut.
  const closeRef = useRef<() => void>(() => {});
  useEffect(() => {
    closeRef.current = close;
  });
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      closeRef.current();
    };
    d.addEventListener("cancel", onCancel);
    return () => d.removeEventListener("cancel", onCancel);
  }, [onResume]);

  if (onResume) return null;

  return (
    <div ref={root}>
      <button
        type="button"
        data-cv-tab
        onClick={open}
        aria-haspopup="dialog"
        aria-label="Open my résumé"
        data-cursor="Print my CV"
        className="group fixed right-0 top-1/2 z-40 h-[74px] w-16 -translate-y-1/2 cursor-pointer overflow-hidden"
      >
        <span
          aria-hidden
          className="absolute inset-y-[5px] left-1 w-[52px] translate-x-[22px] rounded-[3px] border border-ink/15 bg-accent shadow-[0_6px_24px_rgba(46,229,157,0.35),0_2px_8px_rgba(0,0,0,0.25)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[6px] group-hover:-rotate-3 group-focus-visible:translate-x-[6px]"
        >
          <span className="absolute left-[7px] top-[7px] font-mono text-[10px] font-semibold uppercase leading-none text-ink">CV</span>
          {[22, 28, 34, 40, 46, 52].map((top, i) => (
            <span key={top} className="absolute left-[7px] h-px bg-ink/30" style={{ top, width: i % 2 ? 24 : 32 }} />
          ))}
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="cv-title"
        data-lenis-prevent
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-paper backdrop:bg-transparent"
      >
        <div data-cv-overlay className="absolute inset-0 bg-ink/55 backdrop-blur-[3px]" onClick={close} />

        <div data-cv-panel className="theme-dark absolute inset-y-0 right-0 flex w-full max-w-[540px] flex-col border-l border-white/10">
          <header data-cv-rise className="flex items-center justify-between gap-4 px-6 pb-2 pt-5 md:px-8 md:pt-7">
            <p id="cv-title" className="font-mono text-[11px] uppercase tracking-tight text-[var(--muted-fg)]">
              ( Résumé ) <span className="text-paper">{r.shortName}</span>
            </p>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="grid size-9 cursor-pointer place-items-center rounded-full border border-white/15 text-lg leading-none transition-colors hover:bg-white/10"
            >
              ×
            </button>
          </header>

          {/* The paper comes up out of the printer's slot, which is this box's bottom edge. */}
          <div ref={stage} className="relative mx-6 min-h-0 flex-1 overflow-hidden md:mx-8">
            <div className="absolute inset-x-0 bottom-0 flex justify-center">
              <div
                ref={paper}
                className="relative shrink-0 overflow-hidden rounded-t-[3px] shadow-[0_-12px_40px_rgba(0,0,0,0.5)]"
                style={{ width: A4.w * scale, height: A4.h * scale }}
              >
                <div ref={sheet} className="origin-top-left" style={{ width: A4.w, transform: `scale(${scale})` }}>
                  <ResumeSheet r={r} />
                </div>
              </div>
            </div>
          </div>

          {/* The printer: a slot, a light and two buttons. */}
          <div data-cv-rise className="relative px-6 pb-6 md:px-8 md:pb-8">
            <div className="relative z-10 -mx-2 h-2.5 rounded-full bg-black shadow-[inset_0_2px_3px_rgba(0,0,0,0.9)] ring-1 ring-white/12" />
            <div className="-mt-1.5 rounded-b-2xl rounded-t-sm border border-t-0 border-white/10 bg-graphite px-5 pb-5 pt-6">
              <div className="flex items-center justify-between gap-4">
                <p className="flex min-w-0 items-center gap-2.5 font-mono text-[11px] uppercase tracking-tight">
                  <span data-cv-led className="size-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
                  <span aria-live="polite" className="truncate">
                    {status}
                  </span>
                </p>
                <p className="hidden shrink-0 font-mono text-[11px] uppercase tracking-tight text-[var(--muted-fg)] sm:block">
                  A4 · One page
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <RollButton onClick={print} label={saved ? "Print again" : "Print résumé"} arrow={false} />
                <TransitionLink
                  href="/resume"
                  onClick={closeNow}
                  className="inline-flex h-10 items-center rounded-md border border-white/20 px-4 font-mono text-[11px] uppercase tracking-tight transition-colors hover:bg-white/10"
                >
                  Open as a page
                </TransitionLink>
              </div>
              {saved && (
                <p className="mt-4 font-mono text-[11px] uppercase tracking-tight text-[var(--muted-fg)]">
                  Nothing there?{" "}
                  <a
                    href={r.pdf.href}
                    download={r.pdf.fileName}
                    className="text-paper underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-accent"
                  >
                    Grab the PDF
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
