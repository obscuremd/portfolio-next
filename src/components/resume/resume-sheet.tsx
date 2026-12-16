import type { ReactNode } from "react";
import type { ResumeData } from "@/lib/resume";
import { cx } from "@/lib/utils";

/*
  The résumé as one sheet of paper. At A4 width (794 CSS px, as in the CV
  drawer) it lays out in two columns with small type; in a narrower
  container, like a phone, it reflows into one readable column. The `@2xl:`
  classes are container queries on the sheet, not the viewport.

  The downloadable PDF (src/lib/resume-pdf.tsx) is drawn separately in the
  same layout, so change both together.
*/

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="mt-6 grid gap-3 border-t border-ink/12 pt-4 @2xl:mt-[14px] @2xl:grid-cols-[116px_1fr] @2xl:gap-6 @2xl:pt-[12px]">
      <h2 data-feed className="font-mono text-[10px] uppercase tracking-tight text-ink/50 @2xl:text-[8.5px]">( {label} )</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export function ResumeSheet({ r, className }: { r: ResumeData; className?: string }) {
  return (
    <article className={cx("resume-sheet @container relative bg-[#f7f6f2] text-ink", className)}>
      <div className="flex flex-col px-6 py-8 @2xl:min-h-[1123px] @2xl:px-14 @2xl:pb-10 @2xl:pt-10">
        <header data-feed className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <span className="flex items-center gap-2 whitespace-nowrap">
            <span
              aria-hidden
              className="grid size-5 place-items-center rounded-full bg-accent text-[8px] font-semibold text-ink"
            >
              {r.initials}
            </span>
            <span className="text-[12px] font-medium tracking-tight @2xl:text-[10.5px]">{r.shortName}</span>
            <span className="text-[12px] text-ink/50 @2xl:text-[10.5px]">· {r.location}</span>
          </span>
          {r.availability && (
            <span className="flex items-center gap-1.5 whitespace-nowrap font-mono text-[10px] uppercase text-ink/55 @2xl:text-[8.5px]">
              <span className="size-1.5 rounded-full bg-accent" />
              {r.availability}
            </span>
          )}
        </header>

        <div data-feed className="mt-8 @2xl:mt-7">
          <h1 className="text-[34px] font-medium leading-[0.95] tracking-[-0.035em] @2xl:text-[44px]">{r.name}</h1>
          <p className="mt-3 text-[15px] leading-snug text-ink/60 @2xl:mt-2.5 @2xl:text-[14px]">
            {r.role} · {r.headline}
          </p>
        </div>

        <Row label="Profile">
          <p data-feed className="text-[13.5px] leading-[1.55] text-ink/80 @2xl:text-[10.5px]">{r.summary}</p>
        </Row>

        <Row label="Experience">
          <ul className="space-y-4 @2xl:space-y-[9px]">
            {r.experience.map((e) => (
              <li key={e.company} data-feed>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                  <p className="text-[14px] font-medium tracking-tight @2xl:text-[11.5px]">
                    {e.company} <span className="font-normal text-ink/55">· {e.role}</span>
                  </p>
                  <p className="font-mono text-[10px] uppercase text-ink/50 @2xl:text-[8.5px]">{e.period}</p>
                </div>
                {e.stack.length > 0 && (
                  <p className="mt-0.5 font-mono text-[10px] uppercase text-ink/45 @2xl:text-[7.5px]">{e.stack.join(" · ")}</p>
                )}
                {e.highlights.length > 0 && (
                  <ul className="mt-1.5 space-y-1 @2xl:mt-1 @2xl:space-y-0.5">
                    {e.highlights.map((h) => (
                      <li key={h} className="flex gap-2 text-[12.5px] leading-[1.5] text-ink/65 @2xl:text-[9.75px]">
                        <span aria-hidden className="text-ink/30">
                          —
                        </span>
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </Row>

        <Row label="Selected work">
          <ul className="divide-y divide-ink/8">
            {r.work.map((w) => (
              <li
                key={w.title}
                data-feed
                className="grid gap-0.5 py-2 first:pt-0 last:pb-0 @2xl:grid-cols-[92px_1fr_auto] @2xl:items-baseline @2xl:gap-4 @2xl:py-[5px]"
              >
                <a href={w.href} {...ext} className="text-[14px] font-medium tracking-tight @2xl:text-[11px]">
                  {w.title}
                </a>
                <span className="text-[12.5px] text-ink/60 @2xl:text-[9.75px]">{w.blurb}</span>
                <a href={w.href} {...ext} className="font-mono text-[10px] text-ink/45 @2xl:text-[8px]">
                  {w.text}
                </a>
              </li>
            ))}
          </ul>
        </Row>

        <Row label="Skills">
          <ul data-feed className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2 @2xl:gap-y-1">
            {r.skills.map((k) => (
              <li key={k.title} className="text-[13px] @2xl:text-[10px]">
                <span className="font-medium">{k.title}</span> <span className="text-ink/55">· {k.tool}</span>
              </li>
            ))}
          </ul>
        </Row>

        <Row label="Education">
          <ul data-feed className="space-y-1 @2xl:space-y-0.5">
            {r.education.map((e) => (
              <li key={e.school} className="text-[13px] @2xl:text-[10px]">
                <span className="font-medium">{e.school}</span> <span className="text-ink/55">· {e.detail}</span>
              </li>
            ))}
          </ul>
        </Row>

        <Row label="Contact">
          <ul data-feed className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] @2xl:text-[10px]">
            <li>
              <a href={`mailto:${r.email}`} className="font-medium underline decoration-ink/25 underline-offset-2">
                {r.email}
              </a>
            </li>
            {r.links.map((l) => (
              <li key={l.label}>
                <span className="text-ink/50">{l.label} </span>
                <a href={l.href} {...ext} className="font-mono text-[11px] @2xl:text-[8.5px]">
                  {l.text}
                </a>
              </li>
            ))}
          </ul>
        </Row>

        <footer
          data-feed
          className="mt-8 flex flex-wrap justify-between gap-2 border-t border-ink/12 pt-4 font-mono text-[9px] uppercase text-ink/45 @2xl:mt-auto @2xl:text-[7.5px]"
        >
          <span>( Résumé )</span>
          <span className="normal-case">{r.url}</span>
        </footer>
      </div>
    </article>
  );
}
