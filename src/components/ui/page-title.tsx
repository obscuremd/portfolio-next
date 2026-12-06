"use client";

import { useRef } from "react";
import { RevealText } from "@/components/motion/reveal-text";
import { gsap, motion, useGSAP } from "@/lib/gsap";
import { Container, Eyebrow, Section } from "./section";

type Settings = { theme?: "light" | "dark" | null; spacing?: "default" | "compact" | "none" | null; anchor?: string | null };

/** Big page title (Stokt's "Work ↓") with the intro on the right. Used by /work, /lab and the Page header block. */
export function PageTitle({
  title,
  eyebrow,
  intro,
  arrow = true,
  settings,
}: {
  title: string;
  eyebrow?: string | null;
  intro?: string | null;
  arrow?: boolean;
  settings?: Settings | null;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        gsap.from("[data-arrow]", { yPercent: -120, rotate: -90, autoAlpha: 0, duration: 1.4, delay: 0.35 });
        gsap.from("[data-intro]", { autoAlpha: 0, y: 20, duration: 1, delay: 0.5 });
      });
    },
    { scope: root },
  );

  return (
    <Section settings={{ spacing: "none", ...settings }} as="header">
      <Container className="pb-12 pt-32 md:pb-16 md:pt-40">
        <div ref={root} className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
            <h1 className="flex items-end gap-3 text-title font-medium">
              <RevealText as="span" immediate className="block">
                {title}
              </RevealText>
              {arrow && (
                <span aria-hidden className="inline-block overflow-hidden pb-[0.08em] text-[0.55em]">
                  <span data-arrow className="inline-block">
                    ↓
                  </span>
                </span>
              )}
            </h1>
          </div>
          {intro && (
            <p data-intro className="max-w-sm text-lead text-[var(--muted-fg)] md:pb-2">
              {intro}
            </p>
          )}
        </div>
      </Container>
    </Section>
  );
}
