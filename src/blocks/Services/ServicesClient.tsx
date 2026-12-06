"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type MouseEvent } from "react";
import { FadeIn } from "@/components/motion/fade-in";
import { RevealText } from "@/components/motion/reveal-text";
import { MediaView } from "@/components/media/media-view";
import type { IconKind, IconState } from "@/components/three/service-icons";
import { SmartLink } from "@/components/ui/smart-link";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { gsap, motion, useGSAP } from "@/lib/gsap";
import { useMediaQuery } from "@/lib/use-media-query";
import { asMedia, isVideo } from "@/lib/utils";
import type { ServicesBlock } from "@/payload-types";

// three.js loads only in the browser, and only when a card uses a 3D icon.
const IconsCanvas = dynamic(() => import("@/components/three/service-icons").then((m) => m.IconsCanvas), { ssr: false });
const IconView = dynamic(() => import("@/components/three/service-icons").then((m) => m.IconView), { ssr: false });

type Item = NonNullable<ServicesBlock["items"]>[number];

const GLYPHS = ["{ }", "</>", "◎", "⌘"];

function ServiceCard({ item, index, animate }: { item: Item; index: number; animate: boolean }) {
  const card = useRef<HTMLDivElement>(null);
  const media = asMedia(item.media);
  const icon = !media?.url ? ((item.icon as IconKind | null | undefined) ?? null) : null;
  // Shared with the 3D icon: DOM events write it, the render loop reads it.
  const [state] = useState<IconState>(() => ({ hover: 0, x: 0, y: 0, el: null }));
  const { contextSafe } = useGSAP({ scope: card });

  const track = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    Object.assign(state, {
      x: ((e.clientX - r.left) / r.width) * 2 - 1,
      y: ((e.clientY - r.top) / r.height) * 2 - 1,
    });
  };

  const enter = contextSafe((e: MouseEvent<HTMLDivElement>) => {
    Object.assign(state, { hover: 1 });
    if (!window.matchMedia(motion.ok).matches) return;
    gsap.to("[data-title]", { color: "var(--accent)", duration: 0.4, overwrite: true });
    gsap.to("[data-body]", { autoAlpha: 1, y: 0, duration: 0.6, ease: motion.ease, overwrite: true });
    if (!icon && !media) gsap.to("[data-glyph]", { scale: 1.08, rotate: 8, duration: 1, ease: motion.ease, overwrite: true });
    e.currentTarget.querySelector("video")?.play();
  });
  const leave = contextSafe((e: MouseEvent<HTMLDivElement>) => {
    Object.assign(state, { hover: 0, x: 0, y: 0 });
    gsap.to("[data-title]", { color: "var(--fg)", duration: 0.4, overwrite: true });
    gsap.to("[data-body]", { autoAlpha: 0, y: 12, duration: 0.4, overwrite: true });
    if (!icon && !media) gsap.to("[data-glyph]", { scale: 1, rotate: 0, duration: 1, ease: motion.ease, overwrite: true });
    e.currentTarget.querySelector("video")?.pause();
  });

  const inner = (
    <div
      ref={(el) => {
        card.current = el;
        // The card's FadeIn opacity drives the icon's scale-in.
        Object.assign(state, { el: el?.parentElement?.closest("[data-service]") ?? el });
      }}
      onMouseEnter={enter}
      onMouseMove={track}
      onMouseLeave={leave}
      data-cursor={item.href ? (item.href === "/lab" ? "Open the lab" : "See projects") : undefined}
      className="relative aspect-[4/5] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)]"
    >
      {media?.url ? (
        isVideo(media) ? (
          <video className="absolute inset-0 size-full object-cover" src={media.url} muted loop playsInline preload="metadata" />
        ) : (
          <MediaView media={media} sizes="(min-width: 768px) 33vw, 100vw" />
        )
      ) : (
        <div className="absolute inset-x-0 top-0 grid h-[72%] place-items-center">
          <div aria-hidden className="absolute size-2/3 rounded-full bg-accent/10 blur-3xl" />
          {icon ? (
            <IconView kind={icon} state={state} index={index + 1} animate={animate} className="absolute inset-0" />
          ) : (
            <span data-glyph className="relative font-mono text-[clamp(4rem,8vw,7rem)] leading-none text-[var(--fg)]/80">
              {GLYPHS[index % GLYPHS.length]}
            </span>
          )}
        </div>
      )}
      <span className="absolute right-5 top-5 font-mono text-[11px] text-[var(--muted-fg)]">0{index + 1}</span>
      <div className="absolute inset-x-5 bottom-5">
        <p data-body className="invisible mb-3 max-w-xs translate-y-3 text-sm leading-relaxed text-[var(--muted-fg)] opacity-0">
          {item.body}
        </p>
        <p data-title className="text-h3 font-medium">
          {item.title}
        </p>
        {item.tool && <p className="mt-1 font-mono text-[10px] uppercase text-[var(--muted-fg)]">{item.tool}</p>}
      </div>
    </div>
  );

  return (
    <div data-service>
      {item.href ? <SmartLink href={item.href}>{inner}</SmartLink> : inner}
    </div>
  );
}

export function ServicesClient({ block }: { block: ServicesBlock }) {
  const items = block.items ?? [];
  const grid = useRef<HTMLDivElement>(null);
  const animate = !useMediaQuery(motion.reduce);
  const has3d = items.some((i) => i.icon && !asMedia(i.media)?.url);

  return (
    <Section settings={block.section}>
      <Container>
        {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
        {block.heading && (
          <RevealText as="h2" className="mt-4 text-h2 font-medium">
            {block.heading}
          </RevealText>
        )}
        {block.intro && <p className="mt-5 max-w-lg text-[var(--muted-fg)]">{block.intro}</p>}
        <div ref={grid}>
          <FadeIn className="mt-12 grid gap-4 md:grid-cols-3 md:gap-5" y={70} stagger={0.12}>
            {items.map((item, i) => (
              <ServiceCard key={item.id ?? i} item={item} index={i} animate={animate} />
            ))}
          </FadeIn>
        </div>
      </Container>
      {has3d && <IconsCanvas watch={grid} />}
    </Section>
  );
}
