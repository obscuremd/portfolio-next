import type { Metadata } from "next";
import { HomeSections } from "./_components/home-sections";
import { AboutPage, CaseStudyPage, GalleryPage, WorkPage } from "./_components/page-sections";
import { Overview, SystemSections } from "./_components/system";

export const metadata: Metadata = {
  title: "Wireframe",
  robots: { index: false },
};

const index = [
  ["#overview", "Mapping"],
  ["#home", "Home"],
  ["#work-page", "Work"],
  ["#case-page", "Case study"],
  ["#about-page", "About"],
  ["#gallery-page", "Gallery"],
  ["#system", "Motion & tokens"],
];

export default function WireframePage() {
  return (
    <div className="bg-paper text-ink">
      <nav className="sticky top-0 z-50 border-b border-line bg-paper/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-5 overflow-x-auto px-6 py-3 font-mono text-[11px] uppercase">
          <span className="shrink-0 text-muted">Wireframe v1</span>
          {index.map(([href, label]) => (
            <a key={href} href={href} className="shrink-0 hover:text-[#0d8a58]">
              {label}
            </a>
          ))}
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-6">
        <header className="py-16">
          <p className="font-mono text-xs uppercase text-muted">Portfolio v2 · Next.js + GSAP</p>
          <h1 className="mt-2 max-w-4xl text-5xl font-medium leading-[0.95] tracking-[-0.04em] md:text-7xl">
            Your content, Stokt&apos;s structure.
          </h1>
          <p className="mt-5 max-w-2xl text-ink/70">
            Content comes from obs-portfolio-md.netlify.app; layout, pacing and motion patterns come from
            wearestokt.com. Grey crossed boxes are media slots, text bars are body copy, and anything tagged
            <span className="mx-1 rounded-sm border border-accent px-1 font-mono text-[10px] text-accent">draft</span>
            is new copy for you to approve. Green panels describe the GSAP behaviour for each section.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2 font-mono text-[11px]">
            {["/", "/work", "/work/[slug]", "/about", "/gallery"].map((r) => (
              <li key={r} className="rounded border border-line bg-white/60 px-2 py-1">
                {r}
              </li>
            ))}
          </ul>
        </header>

        <Overview />
        <div className="mt-16 space-y-6">
          <HomeSections />
          <WorkPage />
          <CaseStudyPage />
          <AboutPage />
          <GalleryPage />
          <SystemSections />
        </div>
      </main>
    </div>
  );
}
