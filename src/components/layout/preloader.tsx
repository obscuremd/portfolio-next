"use client";

import { useLenis } from "lenis/react";
import { useEffect, useRef } from "react";
import { gsap, motion, SplitText, useGSAP } from "@/lib/gsap";
import { INTRO_SEEN_KEY, markIntroReady } from "@/lib/intro";

/** Runs before first paint: returning visitors in the same tab skip the preloader. */
export const preloaderScript = `try{if(sessionStorage.getItem("${INTRO_SEEN_KEY}"))document.documentElement.dataset.introSeen="1"}catch(e){}`;

/**
 * First-visit intro: a mono counter climbs to 100 while the name rises in,
 * then the panel lifts and hands over to the hero timeline.
 */
export function Preloader({ name, role, enabled }: { name: string; role?: string | null; enabled: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      const seen = document.documentElement.dataset.introSeen === "1";
      const reduce = window.matchMedia(motion.reduce).matches;
      if (!enabled || seen || reduce) {
        gsap.set(root.current, { display: "none" });
        markIntroReady();
        return;
      }

      const split = SplitText.create("[data-name]", { type: "chars", mask: "chars" });
      const counter = { v: 0 };
      const out = root.current!.querySelector<HTMLElement>("[data-count]")!;

      gsap
        .timeline({ defaults: { ease: motion.ease } })
        .from(split.chars, { yPercent: 110, duration: 1, stagger: 0.035 }, 0.2)
        .from("[data-role]", { autoAlpha: 0, y: 10, duration: 0.8 }, 0.6)
        .to(
          counter,
          {
            v: 100,
            duration: 1.8,
            ease: "power2.inOut",
            onUpdate: () => {
              out.textContent = String(Math.round(counter.v)).padStart(3, "0");
            },
          },
          0,
        )
        .to("[data-bar]", { scaleX: 1, duration: 1.8, ease: "power2.inOut" }, 0)
        .add("exit")
        .to(split.chars, { yPercent: -110, duration: 0.7, stagger: 0.02, ease: "power3.in" }, "exit")
        .to("[data-meta]", { autoAlpha: 0, duration: 0.3 }, "exit")
        .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: motion.easeInOut }, "exit+=0.35")
        .add(() => {
          markIntroReady();
          try {
            sessionStorage.setItem(INTRO_SEEN_KEY, "1");
          } catch {}
        }, "exit+=0.55")
        .set(root.current, { display: "none" });
    },
    { scope: root, dependencies: [enabled] },
  );

  // Hold the page still while the intro plays.
  useEffect(() => {
    if (!lenis || document.documentElement.dataset.introSeen === "1" || !enabled) return;
    lenis.stop();
    const release = () => lenis.start();
    window.addEventListener("intro:ready", release, { once: true });
    return () => window.removeEventListener("intro:ready", release);
  }, [lenis, enabled]);

  return (
    <div
      ref={root}
      className="preloader fixed inset-0 z-[100] flex flex-col justify-between bg-ink p-6 text-paper md:p-10"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      aria-hidden
    >
      <div data-meta className="flex justify-between font-mono text-[11px] uppercase text-paper/50">
        <span>( Portfolio )</span>
        <span>©{new Date().getFullYear()}</span>
      </div>
      <div className="flex flex-col items-center gap-4">
        <p
          data-name
          className="text-center text-title font-medium uppercase"
        >
          {name}
        </p>
        {role && (
          <p data-role className="font-mono text-xs uppercase text-paper/60">
            ( {role} )
          </p>
        )}
      </div>
      <div data-meta className="flex items-end justify-between gap-6">
        <div className="h-px flex-1 bg-paper/15">
          <div data-bar className="h-px origin-left scale-x-0 bg-accent" />
        </div>
        <span data-count className="font-mono text-h1 tabular-nums">
          000
        </span>
      </div>
    </div>
  );
}
