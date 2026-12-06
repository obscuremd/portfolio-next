"use client";

/**
 * A tiny signal for "the intro is finished": the preloader on a first visit,
 * or immediately on later visits. The hero waits for it before animating in,
 * so its timeline starts exactly as the preloader panel lifts.
 */
const EVENT = "intro:ready";

declare global {
  interface Window {
    __introReady?: boolean;
  }
}

export function markIntroReady() {
  if (window.__introReady) return;
  window.__introReady = true;
  window.dispatchEvent(new Event(EVENT));
}

export function onIntroReady(cb: () => void): () => void {
  if (window.__introReady) {
    cb();
    return () => {};
  }
  window.addEventListener(EVENT, cb, { once: true });
  return () => window.removeEventListener(EVENT, cb);
}

export const INTRO_SEEN_KEY = "intro-seen";
