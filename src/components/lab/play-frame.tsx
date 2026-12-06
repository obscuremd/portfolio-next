"use client";

import { useRef, useState } from "react";
import { MediaView } from "@/components/media/media-view";
import { gsap, motion, useGSAP } from "@/lib/gsap";
import type { Media } from "@/payload-types";

/**
 * Web builds load only when asked: a poster with a Play button, then the
 * iframe. Keeps heavy WebGL builds from slowing the page and lets the
 * visitor opt in to sound and input capture.
 */
export function PlayFrame({
  url,
  title,
  aspect = "16/9",
  poster,
}: {
  url: string;
  title: string;
  aspect?: string | null;
  poster?: Media | null;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const { contextSafe } = useGSAP({ scope: root });

  const play = contextSafe(() => {
    if (window.matchMedia(motion.reduce).matches) return setPlaying(true);
    gsap
      .timeline({ onComplete: () => setPlaying(true) })
      .to("[data-play-btn]", { scale: 0.85, duration: 0.2, ease: "power2.in" })
      .to("[data-poster]", { autoAlpha: 0, scale: 1.05, duration: 0.5, ease: "power2.inOut" }, "<0.1");
  });

  const fullscreen = () => root.current?.requestFullscreen?.();
  const [w, h] = (aspect || "16/9").split("/").map(Number);

  return (
    <div>
      <div
        ref={root}
        className="relative w-full overflow-hidden rounded-xl bg-black text-paper"
        style={{ aspectRatio: `${w} / ${h}`, maxHeight: "82svh", marginInline: "auto" }}
      >
        {playing ? (
          <iframe
            src={url}
            title={title}
            className="absolute inset-0 size-full border-0"
            allow="autoplay; fullscreen; gamepad; xr-spatial-tracking; accelerometer; gyroscope"
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-popups allow-modals"
          />
        ) : (
          <button
            type="button"
            onClick={play}
            data-cursor="Play"
            className="group absolute inset-0 grid place-items-center"
            aria-label={`Play ${title}`}
          >
            <span data-poster className="absolute inset-0">
              <MediaView media={poster} fallbackTitle={title} fallbackSubtitle="Web build" sizes="100vw" priority />
              <span className="absolute inset-0 bg-black/35 transition-colors duration-500 group-hover:bg-black/20" />
            </span>
            <span
              data-play-btn
              className="relative grid size-24 place-items-center rounded-full bg-accent text-ink transition-transform duration-500 group-hover:scale-110 md:size-32"
            >
              <span className="ml-1 text-2xl md:text-3xl">▶</span>
            </span>
          </button>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between font-mono text-[11px] uppercase text-[var(--muted-fg)]">
        <span>{playing ? "Running in your browser" : "Click to load the build"}</span>
        <span className="flex gap-4">
          {playing && (
            <button type="button" onClick={fullscreen} className="uppercase hover:text-[var(--fg)]">
              Fullscreen ⤢
            </button>
          )}
          <a href={url} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--fg)]">
            Open in new tab ↗
          </a>
        </span>
      </div>
    </div>
  );
}
