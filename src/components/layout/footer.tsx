"use client";

import { useLenis } from "lenis/react";
import { useRef } from "react";
import { MediaView } from "@/components/media/media-view";
import { Magnetic } from "@/components/motion/magnetic";
import { SmartLink } from "@/components/ui/smart-link";
import { gsap, motion, SplitText, useGSAP } from "@/lib/gsap";
import type { Media } from "@/content/types";
import { Clock } from "./clock";

type Link = { label: string; href: string };

/**
 * Stokt-style closing panel: the page lifts off a fixed-feeling footer (the
 * footer content rises slower than the scroll), a background loop or image,
 * link columns, and the name set across the full width at the bottom.
 */
export function Footer({
  name,
  wordmark,
  email,
  nav,
  socials,
  resources,
  media,
  note,
  timezone,
  location,
}: {
  name: string;
  /** Set across the full width at the bottom; usually the short name. */
  wordmark: string;
  email: string;
  nav: Link[];
  socials: Link[];
  resources: Link[];
  media?: Media | null;
  note?: string | null;
  timezone?: string | null;
  location?: string | null;
}) {
  const root = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      // Size the wordmark so it spans the container edge to edge, whatever the name.
      const mark = root.current!.querySelector<HTMLElement>("[data-footer-name]")!;
      const fit = () => {
        mark.style.fontSize = "100px";
        const ratio = mark.parentElement!.clientWidth / mark.scrollWidth;
        mark.style.fontSize = `${Math.floor(100 * ratio * 0.995)}px`;
      };
      fit();
      const ro = new ResizeObserver(fit);
      ro.observe(mark.parentElement!);
      document.fonts?.ready.then(fit);

      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        // Content drifts up from below as the footer comes in: feels revealed, not scrolled.
        gsap.fromTo(
          inner.current,
          { yPercent: -35 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true },
          },
        );
        gsap.fromTo(
          "[data-footer-media]",
          { scale: 1.2 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true },
          },
        );
        SplitText.create("[data-footer-name]", {
          type: "chars",
          mask: "chars",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.chars, {
              yPercent: 100,
              stagger: 0.03,
              duration: 1.2,
              ease: motion.ease,
              scrollTrigger: { trigger: "[data-footer-name]", start: "top 98%", toggleActions: "play none none none" },
            }),
        });
      });
      return () => ro.disconnect();
    },
    { scope: root },
  );

  const toTop = () => (lenis ? lenis.scrollTo(0, { duration: 2 }) : window.scrollTo({ top: 0, behavior: "smooth" }));
  const year = new Date().getFullYear();

  return (
    <footer ref={root} data-theme="dark" className="theme-dark relative overflow-hidden">
      <div data-footer-media className="absolute inset-0 opacity-40">
        {media?.url ? (
          <MediaView media={media} sizes="100vw" />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_30%,color-mix(in_oklab,var(--accent)_30%,transparent),transparent_70%)]" />
        )}
      </div>
      <div className="grain absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />

      <div ref={inner} className="relative mx-auto flex min-h-[100svh] max-w-[1680px] flex-col justify-between px-5 pb-6 pt-28 md:px-10 md:pt-36">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="font-mono text-[11px] uppercase text-[var(--muted-fg)]">( Say hello )</p>
            <Magnetic strength={0.15}>
              <a
                href={`mailto:${email}`}
                data-cursor="Write ✉"
                className="mt-5 block text-h2 font-medium [overflow-wrap:anywhere] transition-colors hover:text-accent"
              >
                {email}
              </a>
            </Magnetic>
            {note && <p className="mt-6 max-w-sm text-sm text-[var(--muted-fg)]">{note}</p>}
          </div>

          <FooterColumn title="Index" links={nav} className="md:col-span-2 md:col-start-8" />
          <FooterColumn title="Resources" links={resources} className="md:col-span-2" />
          <FooterColumn title="Socials" links={socials} className="md:col-span-1" />
        </div>

        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[var(--line)] pt-5 font-mono text-[11px] uppercase text-[var(--muted-fg)]">
            <span>
              ©{year} {name}
            </span>
            <span className="flex items-center gap-2">
              {location && <span>{location}</span>}
              <Clock timeZone={timezone} />
            </span>
            <button type="button" onClick={toTop} className="uppercase transition-colors hover:text-[var(--fg)]">
              Back to top ↑
            </button>
          </div>
          <div className="mt-4 overflow-hidden">
            <p
              data-footer-name
              aria-hidden
              className="w-max whitespace-nowrap text-[12vw] font-medium uppercase leading-[0.8] tracking-[-0.06em]"
            >
              {wordmark}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links, className }: { title: string; links: Link[]; className?: string }) {
  if (!links.length) return null;
  return (
    <div className={className}>
      <p className="font-mono text-[11px] uppercase text-[var(--muted-fg)]">( {title} )</p>
      <ul className="mt-5 space-y-2">
        {links.map((l) => (
          <li key={l.href + l.label}>
            <SmartLink href={l.href} className="group inline-flex items-center gap-1.5 text-lg tracking-[-0.01em]">
              <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">
                {l.label}
              </span>
            </SmartLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
