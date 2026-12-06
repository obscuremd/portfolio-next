"use client";

import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { Flip } from "gsap/Flip";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// Register once, on the client only. Always import gsap from here so plugins
// are registered before any component uses them.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, InertiaPlugin, Flip, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1.1 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** Shared easing/timing so every animation on the site feels like one system. */
export const motion = {
  ease: "expo.out",
  easeInOut: "power4.inOut",
  reveal: 1.1,
  stagger: 0.08,
  /** gsap.matchMedia condition for "animations allowed". */
  ok: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  /** Pointer devices that can hover (custom cursor, magnetic, tilt). */
  fine: "(hover: hover) and (pointer: fine)",
} as const;

export { gsap, Draggable, Flip, InertiaPlugin, ScrollTrigger, SplitText, useGSAP };
