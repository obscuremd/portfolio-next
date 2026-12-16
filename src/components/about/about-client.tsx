"use client";

import { useRef } from "react";
import { Clock } from "@/components/layout/clock";
import { MediaView } from "@/components/media/media-view";
import { FadeIn } from "@/components/motion/fade-in";
import { Marquee } from "@/components/motion/marquee";
import { RevealText } from "@/components/motion/reveal-text";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Eyebrow } from "@/components/ui/section";
import { useTransitionNavigate } from "@/components/providers/transition";
import { gsap, motion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cx } from "@/lib/utils";
import type { Experience, Setting } from "@/content/types";

type Chapter = { id: string; label: string };

/**
 * Two columns: a sticky profile card with a chapter index on the left, the
 * story on the right. The index tracks which chapter is on screen; clicking
 * one scrolls there through Lenis.
 */
export function AboutClient({ settings: s, experience }: { settings: Setting; experience: Experience[] }) {
  const root = useRef<HTMLDivElement>(null);
  const navigate = useTransitionNavigate();
  const portrait = s.portrait;
  const initials = s.shortName
    .split(" ")
    .map((w) => w[0])
    .join("");

  const chapters: Chapter[] = [
    { id: "story", label: "Story" },
    ...(experience.length ? [{ id: "experience", label: "Experience" }] : []),
    ...(s.studies?.length ? [{ id: "studies", label: "Studies" }] : []),
    ...(s.skills?.length ? [{ id: "skills", label: "Skills" }] : []),
  ];

  useGSAP(
    () => {
      chapters.forEach((c) => {
        ScrollTrigger.create({
          trigger: `#${c.id}`,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => {
            if (!self.isActive) return;
            gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((el) => {
              const on = el.dataset.chapter === c.id;
              el.classList.toggle("text-[var(--fg)]", on);
              el.classList.toggle("text-[var(--muted-fg)]", !on);
              gsap.to(el.querySelector("[data-dot]"), { scale: on ? 1 : 0, duration: 0.4, ease: motion.ease });
            });
          },
        });
      });

      const mm = gsap.matchMedia();
      mm.add(motion.ok, () => {
        gsap.fromTo(
          "[data-portrait]",
          { clipPath: "inset(100% 0% 0% 0% round 12px)" },
          { clipPath: "inset(0% 0% 0% 0% round 12px)", duration: 1.5, ease: motion.ease, delay: 0.2 },
        );
        gsap.from("[data-portrait-inner]", { scale: 1.3, duration: 1.8, ease: motion.ease, delay: 0.2 });
        gsap.utils.toArray<HTMLElement>("[data-job]").forEach((job) => {
          gsap.from(job.querySelectorAll("[data-job-line]"), {
            autoAlpha: 0,
            y: 24,
            stagger: 0.06,
            duration: 1,
            scrollTrigger: { trigger: job, start: "top 85%", toggleActions: "play none none none" },
          });
          gsap.fromTo(
            job.querySelector("[data-job-rule]"),
            { scaleX: 0 },
            { scaleX: 1, duration: 1.4, ease: motion.easeInOut, scrollTrigger: { trigger: job, start: "top 90%", toggleActions: "play none none none" } },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <Container className="grid gap-12 pb-24 md:grid-cols-12 md:gap-10 md:pb-36">
        <aside className="md:col-span-4">
          <div className="md:sticky md:top-28">
            <div data-portrait className="relative aspect-[4/5] overflow-hidden rounded-xl bg-graphite text-paper">
              <div data-portrait-inner className="absolute inset-0">
                {portrait ? (
                  <MediaView media={portrait} sizes="(min-width: 768px) 30vw, 100vw" priority />
                ) : (
                  <div className="grid size-full place-items-center bg-[radial-gradient(80%_60%_at_70%_20%,color-mix(in_oklab,var(--accent)_35%,transparent),transparent_70%)]">
                    <span className="text-[clamp(5rem,12vw,10rem)] font-medium tracking-[-0.06em]">{initials}</span>
                  </div>
                )}
              </div>
              <div className="grain absolute inset-0" />
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between font-mono text-[11px] uppercase">
                <span className="flex items-center gap-2">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                    <span className="relative inline-flex size-2 rounded-full bg-accent" />
                  </span>
                  {s.availability || "Available"}
                </span>
                <Clock timeZone={s.timezone} />
              </div>
            </div>

            <div className="mt-6 space-y-1">
              <p className="text-h3 font-medium">{s.name}</p>
              <p className="text-[var(--muted-fg)]">
                {[s.role, s.location].filter(Boolean).join(" · ")}
              </p>
              {!!s.languages?.length && (
                <p className="font-mono text-[11px] uppercase text-[var(--muted-fg)]">Speaks {s.languages.join(", ")}</p>
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <RollButton href={`mailto:${s.email}`} label="Email me" />
              {s.resumeUrl && <RollButton href={s.resumeUrl} label="Résumé" variant="ghost" download={s.resumeUrl.endsWith(".pdf")} />}
            </div>

            <nav aria-label="On this page" className="mt-10 hidden border-t border-[var(--line)] pt-5 md:block">
              <ul className="space-y-2">
                {chapters.map((c, i) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      data-chapter={c.id}
                      onClick={() => navigate?.(`#${c.id}`)}
                      className={cx(
                        "flex items-center gap-3 font-mono text-[11px] uppercase transition-colors",
                        i === 0 ? "text-[var(--fg)]" : "text-[var(--muted-fg)]",
                      )}
                    >
                      <span data-dot className={cx("size-1.5 rounded-full bg-accent", i !== 0 && "scale-0")} />
                      {String(i + 1).padStart(2, "0")} {c.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        <div className="space-y-24 md:col-span-7 md:col-start-6 md:space-y-36">
          <section id="story">
            <Eyebrow>Story</Eyebrow>
            <RevealText as="p" className="mt-6 text-stat font-medium">
              {s.bio || s.intro || ""}
            </RevealText>
            {s.bio && s.intro && <p className="mt-8 max-w-xl text-lead text-[var(--muted-fg)]">{s.intro}</p>}
          </section>

          {!!experience.length && (
            <section id="experience">
              <Eyebrow>Experience</Eyebrow>
              <div className="mt-8 space-y-14">
                {experience.map((job) => (
                  <article key={job.company} data-job>
                    <div data-job-rule className="h-px origin-left bg-[var(--line)]" />
                    <div className="mt-6 grid gap-4 md:grid-cols-7">
                      <p data-job-line className="font-mono text-[11px] uppercase text-[var(--muted-fg)] md:col-span-2">
                        {job.period}
                        {job.location && (
                          <>
                            <br />
                            {job.location}
                          </>
                        )}
                      </p>
                      <div className="md:col-span-5">
                        <p data-job-line className="text-h3 font-medium">
                          {job.role}
                        </p>
                        <p data-job-line className="mt-1 text-[var(--muted-fg)]">
                          {job.company}
                        </p>
                        {!!job.stack?.length && (
                          <ul data-job-line className="mt-4 flex flex-wrap gap-1.5" aria-label="Stack">
                            {job.stack.map((t) => (
                              <li key={t} className="rounded-full border border-[var(--line)] px-2.5 py-1 font-mono text-[10px] uppercase">
                                {t}
                              </li>
                            ))}
                          </ul>
                        )}
                        {!!job.highlights?.length && (
                          <ul className="mt-5 space-y-2">
                            {job.highlights.map((h, i) => (
                              <li key={h.id ?? i} data-job-line className="flex gap-3 text-[15px] leading-relaxed">
                                <span className="mt-[0.6em] size-1 shrink-0 rounded-full bg-[var(--fg)]" />
                                {h.text}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {!!s.studies?.length && (
            <section id="studies">
              <Eyebrow>Studies</Eyebrow>
              <FadeIn className="mt-8 divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {s.studies.map((st, i) => (
                  <div key={st.id ?? i} className="flex flex-wrap items-baseline justify-between gap-3 py-5">
                    <p className="text-h3 font-medium">{st.school}</p>
                    {st.detail && <p className="text-sm text-[var(--muted-fg)]">{st.detail}</p>}
                  </div>
                ))}
              </FadeIn>
            </section>
          )}

          {!!s.skills?.length && (
            <section id="skills">
              <Eyebrow>Skills</Eyebrow>
              <FadeIn className="mt-8 grid gap-4 sm:grid-cols-2">
                {s.skills.map((sk, i) => (
                  <div key={sk.id ?? i} className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <p className="text-h3 font-medium">{sk.title}</p>
                      {sk.tool && <span className="whitespace-nowrap font-mono text-[10px] uppercase text-[var(--muted-fg)]">{sk.tool}</span>}
                    </div>
                    {sk.body && <p className="mt-3 text-[15px] text-[var(--muted-fg)]">{sk.body}</p>}
                  </div>
                ))}
              </FadeIn>
            </section>
          )}
        </div>
      </Container>

      {!!s.toolbox?.length && (
        <div data-theme="dark" className="theme-dark overflow-hidden py-14 md:py-20">
          <Container>
            <Eyebrow>Toolbox</Eyebrow>
          </Container>
          <Marquee speed={50} className="mt-8">
            {s.toolbox.map((t) => (
              <span key={t} className="mx-5 inline-flex items-center gap-5 text-h2 font-medium">
                {t}
                <span className="text-[0.45em] text-accent">✳</span>
              </span>
            ))}
          </Marquee>
        </div>
      )}
    </div>
  );
}
