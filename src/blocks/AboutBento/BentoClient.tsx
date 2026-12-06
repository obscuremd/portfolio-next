"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { Clock } from "@/components/layout/clock";
import { CountUp } from "@/components/motion/count-up";
import type { GlobeConfig, Position } from "@/components/three/globe";
import { Marquee } from "@/components/motion/marquee";
import { MediaView } from "@/components/media/media-view";
import { SmartLink } from "@/components/ui/smart-link";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { gsap, motion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { asMedia, cx } from "@/lib/utils";
import type { AboutBentoBlock, Setting } from "@/payload-types";

// three.js and the globe data load only in the browser, after the page.
const World = dynamic(() => import("@/components/three/globe").then((m) => m.World), { ssr: false });

const cell = "relative overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)]";

const LAGOS = { lat: 6.5244, lng: 3.3792 };

/** Aceternity globe, in the site palette: deep-green body, paper dots, accent arcs. */
const GLOBE: GlobeConfig = {
  globeColor: "#0f3b2a",
  emissive: "#0a2a1e",
  emissiveIntensity: 0.2,
  shininess: 0.9,
  polygonColor: "rgba(242,240,235,0.72)",
  showAtmosphere: true,
  atmosphereColor: "#2ee59d",
  atmosphereAltitude: 0.12,
  ringColor: "#2ee59d",
  ambientLight: "#2ee59d",
  directionalLeftLight: "#ffffff",
  directionalTopLight: "#ffffff",
  pointLight: "#ffffff",
  arcTime: 1200,
  arcLength: 0.9,
  rings: 1,
  maxRings: 3,
  initialPosition: LAGOS,
  autoRotate: true,
  autoRotateSpeed: 0.6,
};

/** Lagos out to the world. */
const ARCS: Position[] = (
  [
    [51.5072, -0.1276, 0.2], // London
    [40.7128, -74.006, 0.3], // New York
    [52.52, 13.405, 0.2], // Berlin
    [25.2048, 55.2708, 0.2], // Dubai
    [-1.2921, 36.8219, 0.15], // Nairobi
    [43.6532, -79.3832, 0.3], // Toronto
    [-26.2041, 28.0473, 0.15], // Johannesburg
    [37.7749, -122.4194, 0.5], // San Francisco
    [-23.5505, -46.6333, 0.25], // São Paulo
    [1.3521, 103.8198, 0.4], // Singapore
  ] as const
).map(([endLat, endLng, arcAlt], i) => ({
  order: i + 1,
  startLat: LAGOS.lat,
  startLng: LAGOS.lng,
  endLat,
  endLng,
  arcAlt,
  color: i % 3 === 2 ? "#f2f0eb" : "#2ee59d",
}));

export function BentoClient({ block, settings }: { block: AboutBentoBlock; settings: Setting }) {
  const root = useRef<HTMLDivElement>(null);
  const portrait = asMedia(block.portrait) ?? asMedia(settings.portrait);
  const currentlyMedia = asMedia(block.currentlyMedia);
  const bio = block.bio || settings.bio;
  const initials = settings.shortName
    .split(" ")
    .map((w) => w[0])
    .join("");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        const cells = gsap.utils.toArray<HTMLElement>("[data-cell]");
        gsap.set(cells, { clipPath: "inset(100% 0% 0% 0% round 12px)" });
        ScrollTrigger.batch(cells, {
          start: "top 90%",
          onEnter: (batch) =>
            gsap.to(batch, {
              clipPath: "inset(0% 0% 0% 0% round 12px)",
              duration: 1.3,
              ease: motion.ease,
              stagger: 0.09,
            }),
        });
        gsap.to("[data-pulse]", { scale: 2.6, opacity: 0, duration: 1.6, repeat: -1, ease: "power2.out" });
      });
    },
    { scope: root },
  );

  return (
    <Section settings={block.section}>
      <Container>
        {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
        <div ref={root} className="mt-8 grid gap-3 md:grid-cols-4 md:gap-4">
          {/* Stats */}
          <div className="grid gap-3 md:gap-4">
            {(block.stats ?? []).map((s) => (
              <div key={s.id ?? s.label} data-cell className={cx(cell, "flex flex-col justify-between p-5 md:p-6")}>
                <CountUp value={s.value} className="text-stat font-medium" />
                <p className="mt-6 font-mono text-[10px] uppercase text-[var(--muted-fg)]">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Currently */}
          <div data-cell className={cx(cell, "flex min-h-80 flex-col justify-between")}>
            <div className="relative h-56 md:flex-1">
              {currentlyMedia ? (
                <MediaView media={currentlyMedia} sizes="25vw" />
              ) : (
                <div className="absolute inset-0 grid place-items-center">
                  <div aria-hidden className="absolute size-40 rounded-full bg-accent/15 blur-3xl" />
                  <span className="relative font-mono text-7xl text-[var(--fg)]/80">&lt;/&gt;</span>
                </div>
              )}
            </div>
            <div className="p-5 md:p-6">
              <p className="font-mono text-[10px] uppercase text-[var(--muted-fg)]">{block.currentlyLabel}</p>
              <p className="mt-2 text-base leading-snug">{block.currentlyText}</p>
            </div>
          </div>

          {/* Location */}
          <div data-cell className={cx(cell, "flex min-h-80 flex-col items-center gap-3 px-8 pb-8 text-center md:col-span-2")}>
            <div className="relative -mx-8 h-72 self-stretch md:h-auto md:min-h-64 md:flex-1">
              <div aria-hidden className="absolute inset-0 m-auto size-44 rounded-full bg-accent/15 blur-3xl" />
              <World globeConfig={GLOBE} data={ARCS} className="absolute inset-0" />
            </div>
            <p className="text-h3">Based in {settings.location}</p>
            <p className="flex items-center gap-2.5 font-mono text-xs uppercase">
              <span className="relative inline-flex size-2">
                <span data-pulse className="absolute inset-0 rounded-full bg-accent" />
                <span className="relative size-2 rounded-full bg-accent" />
              </span>
              {settings.availability}
            </p>
            <Clock timeZone={settings.timezone} seconds showOffset className="font-mono text-xs text-[var(--muted-fg)]" />
          </div>

          {/* Bio */}
          <div data-cell className={cx(cell, "grid gap-6 p-4 md:col-span-3 md:grid-cols-[minmax(0,18rem)_1fr] md:p-5")}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-graphite">
              {portrait ? (
                <MediaView media={portrait} sizes="18rem" />
              ) : (
                <div className="absolute inset-0 grid place-items-center bg-accent-deep text-paper">
                  <span className="text-8xl font-medium tracking-[-0.06em]">{initials}</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-paper">
                <p className="text-lg font-medium">{settings.shortName}</p>
                <p className="font-mono text-[10px] uppercase text-paper/70">{settings.role}</p>
              </div>
            </div>
            <div className="flex flex-col justify-between gap-8 py-2 md:pr-6">
              <div>
                {block.bioHeading && <p className="text-h3 font-medium">{block.bioHeading}</p>}
                {bio && <p className="mt-4 max-w-xl leading-relaxed text-[var(--muted-fg)]">{bio}</p>}
              </div>
              {block.cta?.href && block.cta.label && (
                <SmartLink href={block.cta.href} className="font-mono text-xs uppercase text-accent hover:underline">
                  {block.cta.label} →
                </SmartLink>
              )}
            </div>
          </div>

          {/* Studies */}
          {block.showStudies && !!settings.studies?.length && (
            <div data-cell className={cx(cell, "p-5 md:p-6")}>
              <p className="font-mono text-[10px] uppercase text-[var(--muted-fg)]">Studies</p>
              <ul className="mt-6 space-y-5">
                {settings.studies.map((s) => (
                  <li key={s.id ?? s.school}>
                    <p className="text-base leading-snug">{s.school}</p>
                    <p className="mt-1 text-sm text-[var(--muted-fg)]">{s.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Toolbox */}
          {block.showToolbox && !!settings.toolbox?.length && (
            <div data-cell className={cx(cell, "flex flex-col gap-5 p-5 md:col-span-4 md:flex-row md:items-center md:p-6")}>
              <div className="shrink-0">
                <p className="text-lg">Everyday toolbox</p>
                <p className="text-sm text-[var(--muted-fg)]">Mastered for every project.</p>
              </div>
              <Marquee speed={30} pauseOnHover className="min-w-0 flex-1">
                {settings.toolbox.map((tool) => (
                  <span
                    key={tool}
                    className="mx-1.5 grid h-16 min-w-28 place-items-center rounded-lg border border-[var(--line)] px-4 font-mono text-[11px] uppercase"
                  >
                    {tool}
                  </span>
                ))}
              </Marquee>
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}
