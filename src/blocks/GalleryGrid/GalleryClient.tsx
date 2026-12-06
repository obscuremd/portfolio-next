"use client";

import { useLenis } from "lenis/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { MediaView } from "@/components/media/media-view";
import { Flip, gsap, motion, useGSAP } from "@/lib/gsap";
import type { Media } from "@/payload-types";

const ratioOf = (m: Media) =>
  m.width && m.height ? m.width / m.height : 4 / 3;
/** Each column drifts at its own speed; the middle one runs against the others. */
const DRIFT = [6, -10, 4];

/**
 * Masonry columns that drift at different speeds as you scroll. Clicking an
 * image flips it out of the grid into a full-screen viewer (GSAP Flip) and
 * back again on close; arrow keys page through, Escape closes.
 */
export function GalleryClient({ images }: { images: Media[] }) {
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const thumbs = useRef(new Map<number, HTMLButtonElement>());
  const flipState = useRef<Flip.FlipState | null>(null);
  const closing = useRef(false);
  const lenis = useLenis();

  const [cols, setCols] = useState(3);
  const [active, setActive] = useState<number | null>(null);

  // Two columns on small screens. Starts at 3 to match the server render.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setCols(mq.matches ? 3 : 2);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const columns = Array.from({ length: cols }, (_, c) =>
    images.map((m, i) => ({ m, i })).filter(({ i }) => i % cols === c),
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        gsap.utils.toArray<HTMLElement>("[data-col]").forEach((col, c) => {
          const d = DRIFT[c % DRIFT.length];
          gsap.fromTo(
            col,
            { yPercent: d },
            {
              yPercent: -d,
              ease: "none",
              scrollTrigger: {
                trigger: root.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });
        gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((tile) => {
          gsap.fromTo(
            tile,
            { clipPath: "inset(100% 0% 0% 0% round 10px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 10px)",
              duration: 1.3,
              ease: motion.ease,
              scrollTrigger: { trigger: tile, start: "top 95%", toggleActions: "play none none none" },
            },
          );
        });
      });
    },
    { scope: root, dependencies: [cols], revertOnUpdate: true },
  );

  const open = (i: number) => {
    if (active !== null) return;
    const thumb = thumbs.current.get(i);
    if (!thumb) return;
    flipState.current = Flip.getState(thumb);
    lenis?.stop();
    setActive(i);
  };

  // The viewer just mounted: fly it out of the thumbnail it came from.
  useLayoutEffect(() => {
    if (active === null || !flipState.current || !frame.current) return;
    const state = flipState.current;
    flipState.current = null;
    const thumb = thumbs.current.get(active);
    gsap.set(thumb ?? [], { autoAlpha: 0 });
    gsap.fromTo(
      backdrop.current,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.5, ease: "power2.out" },
    );
    gsap.fromTo(
      "[data-lb-chrome]",
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.4, delay: 0.5 },
    );
    if (window.matchMedia(motion.reduce).matches) return;
    Flip.from(state, {
      targets: frame.current,
      duration: 0.95,
      ease: motion.ease,
      scale: true,
    });
  }, [active]);

  const close = useCallback(() => {
    if (active === null || closing.current) return;
    closing.current = true;
    const thumb = thumbs.current.get(active);
    const done = () => {
      gsap.set(thumb ?? [], { autoAlpha: 1 });
      closing.current = false;
      setActive(null);
      lenis?.start();
    };
    gsap.to("[data-lb-chrome]", { autoAlpha: 0, duration: 0.2 });
    gsap.to(backdrop.current, {
      autoAlpha: 0,
      duration: 0.6,
      delay: 0.15,
      ease: "power2.inOut",
    });
    if (!thumb || !frame.current || window.matchMedia(motion.reduce).matches) {
      gsap.to(frame.current, { autoAlpha: 0, duration: 0.3, onComplete: done });
      return;
    }
    Flip.fit(frame.current, thumb, {
      scale: true,
      duration: 0.8,
      ease: motion.easeInOut,
      onComplete: done,
    });
  }, [active, lenis]);

  const step = useCallback(
    (dir: 1 | -1) => {
      if (active === null || closing.current) return;
      const next = (active + dir + images.length) % images.length;
      gsap.set(thumbs.current.get(active) ?? [], { autoAlpha: 1 });
      gsap.set(thumbs.current.get(next) ?? [], { autoAlpha: 0 });
      gsap.fromTo(
        frame.current,
        { autoAlpha: 0, x: dir * 40 },
        { autoAlpha: 1, x: 0, duration: 0.6, ease: motion.ease },
      );
      setActive(next);
    },
    [active, images.length],
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, close, step]);

  const current = active !== null ? images[active] : null;
  const ratio = current ? ratioOf(current) : 1;

  return (
    <>
      <div
        ref={root}
        className="mt-12 grid gap-3 py-[6vh] md:gap-5"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {columns.map((col, c) => (
          <div
            key={`${cols}-${c}`}
            data-col
            className="flex flex-col gap-3 md:gap-5"
          >
            {col.map(({ m, i }) => (
              <button
                key={m.id}
                ref={(el) => {
                  if (el) thumbs.current.set(i, el);
                  else thumbs.current.delete(i);
                }}
                type="button"
                data-tile
                data-flip-id={`gallery-${i}`}
                data-cursor="View"
                onClick={() => open(i)}
                aria-label={`Open image ${i + 1}: ${m.alt}`}
                className="group relative block w-full overflow-hidden rounded-[10px] bg-graphite"
                style={{ aspectRatio: ratioOf(m) }}
              >
                <span className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-105">
                  <MediaView media={m} sizes="(min-width: 768px) 33vw, 50vw" />
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>

      {current &&
        active !== null &&
        createPortal(
          <div
            role="dialog"
            aria-modal
            aria-label={current.alt}
            className="fixed inset-0 z-[70] grid place-items-center"
          >
            <div
              ref={backdrop}
              onClick={close}
              className="absolute inset-0 bg-ink/92 backdrop-blur-sm"
            />
            <div
              ref={frame}
              data-flip-id={`gallery-${active}`}
              className="relative overflow-hidden rounded-[10px] bg-graphite"
              style={{
                aspectRatio: ratio,
                width: `min(90vw, calc(82svh * ${ratio}))`,
              }}
            >
              <MediaView media={current} sizes="90vw" priority />
            </div>
            <div
              data-lb-chrome
              className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-5 text-paper md:p-8"
            >
              <p className="font-mono text-[11px] uppercase text-paper/60">
                ( {String(active + 1).padStart(2, "0")} /{" "}
                {String(images.length).padStart(2, "0")} )
              </p>
              <button
                type="button"
                onClick={close}
                className="pointer-events-auto rounded-md border border-paper/20 px-3 py-2 font-mono text-[11px] uppercase hover:bg-paper hover:text-ink"
              >
                Close ✕
              </button>
            </div>
            {images.length > 1 && (
              <div
                data-lb-chrome
                className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-5 text-paper md:p-8"
              >
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className="font-mono text-[11px] uppercase hover:text-accent"
                >
                  ← Prev
                </button>
                {(current.caption || current.alt) && (
                  <p className="max-w-md text-center text-sm text-paper/70">
                    {current.caption || current.alt}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="font-mono text-[11px] uppercase hover:text-accent"
                >
                  Next →
                </button>
              </div>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
