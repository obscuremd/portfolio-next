"use client";

import { gsap } from "@/lib/gsap";

/*
  Printing the résumé, and the "paper feeding out of a printer" motion shared
  by the /resume page and the CV drawer.
*/

/**
 * Opens the browser's print dialog with only the résumé on the page (see
 * `.resume-print` in globals.css), and names the PDF after you.
 */
export function printResume(fileName: string) {
  const html = document.documentElement;
  const prevMode = html.dataset.print;
  const prevTitle = document.title;

  html.dataset.print = "resume";
  document.title = fileName;

  const restore = () => {
    window.removeEventListener("afterprint", restore);
    document.title = prevTitle;
    if (prevMode) html.dataset.print = prevMode;
    else delete html.dataset.print;
  };
  window.addEventListener("afterprint", restore);
  window.print();
}

/** "Erhenede Mudiaga Daniel" -> "Erhenede-Mudiaga-Daniel-Resume" */
export const resumeFileName = (name: string) => `${name.trim().split(/\s+/).join("-")}-Resume`;

/**
 * A printer's line feed: the paper advances in short, smooth steps rather
 * than one long slide.
 */
export function lineFeed(steps: number) {
  return (p: number) => {
    if (p >= 1) return 1;
    const x = p * steps;
    const k = Math.floor(x);
    const r = x - k;
    return (k + r * r * (3 - 2 * r)) / steps;
  };
}

/** The time (0–1) at which an ease first reaches `target`. */
function inverse(ease: (p: number) => number, target: number) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (ease(mid) < target) lo = mid;
    else hi = mid;
  }
  return hi;
}

/**
 * Inks each `[data-feed]` line of the sheet just as it reaches the print
 * line, given an animation that reveals the sheet top to bottom over
 * `duration` seconds with `ease`. Call it with the same timeline, at the
 * position the reveal starts.
 */
export function inkLines(
  tl: gsap.core.Timeline,
  sheet: HTMLElement,
  { duration, ease, at = 0 }: { duration: number; ease: (p: number) => number; at?: number },
) {
  const box = sheet.getBoundingClientRect();
  const lines = gsap.utils.toArray<HTMLElement>("[data-feed]", sheet);
  gsap.set(lines, { autoAlpha: 0 });
  for (const line of lines) {
    const r = line.getBoundingClientRect();
    // The line counts as printed once its middle is through.
    const f = Math.min(1, Math.max(0, (r.top + r.height * 0.5 - box.top) / box.height));
    tl.fromTo(
      line,
      { autoAlpha: 0, y: 4, filter: "blur(2px)" },
      { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "power2.out", clearProps: "filter,transform" },
      at + duration * inverse(ease, f),
    );
  }
  return lines;
}
