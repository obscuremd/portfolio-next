import { experience, gallery, profile, projects, services, studies, toolbox } from "@/content/site";
import { Box, Btn, Chip, Draft, Eyebrow, Frame, Lines, PageHeading, Spec, cx } from "./primitives";

const assetive = projects.find((p) => p.slug === "assetive")!;

export function WorkPage() {
  return (
    <>
      <PageHeading
        id="work-page"
        route="/work"
        title="Work index"
        blurb="Stokt's case-study collection: a two-column grid of big covers, then an archive table. Projects with a case study open it; the rest link to the live site or stay in the archive."
      />
      <Spec
        id="work-grid"
        num="W1"
        title="Grid + archive"
        refNote="/case-study-collection"
        content={[
          `Header: "Work ↓" left, short intro right.`,
          `Grid: ${projects.filter((p) => p.featured).map((p) => p.title).join(", ")}. Cover, title, tags.`,
          "Archive table: Project / Type / Client / Year for everything, including smaller builds like BCGym and the RWA platform.",
        ]}
        motion={[
          "Covers reveal with clip-path from the bottom while the inner image scales 1.2→1.",
          "Hover: image scale 1.04 and the VIEW CASE cursor pill.",
          "Archive rows: on hover a floating thumbnail follows the cursor (quickTo) and swaps per row.",
        ]}
      >
        <Frame>
          <div className="flex items-start justify-between gap-6">
            <p className="text-5xl font-medium tracking-[-0.04em]">Work ↓</p>
            <div className="max-w-xs text-[11px] text-ink/60">
              Products I&apos;ve designed, built and shipped, from cloud storage to vehicle inventory.
              <Draft />
            </div>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {projects
              .filter((p) => p.featured)
              .slice(0, 4)
              .map((p) => (
                <div key={p.slug} className="relative">
                  <Box label={`${p.title} cover`} className="h-48" />
                  <div className="absolute bottom-3 left-3">
                    <p className="text-sm font-medium">{p.title}</p>
                    <div className="mt-1 flex gap-1">
                      {p.tags.slice(0, 2).map((t) => (
                        <Chip key={t}>{t}</Chip>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
          </div>
          <div className="mt-8">
            <Eyebrow>Archive</Eyebrow>
            <div className="mt-3 text-[12px]">
              {projects.map((p) => (
                <div
                  key={p.slug}
                  className="grid grid-cols-[1.4fr_1.4fr_1fr_auto] gap-4 border-t border-black/10 py-2"
                >
                  <span>{p.title}</span>
                  <span className="text-ink/55">/ {p.tags.slice(0, 2).join(" / ")}</span>
                  <span className="text-ink/55">{p.client ?? "Personal"}</span>
                  <span className="text-ink/55">/ {p.year}</span>
                </div>
              ))}
            </div>
          </div>
        </Frame>
      </Spec>
    </>
  );
}

export function CaseStudyPage() {
  const features = ["Secure Authentication", "Scalable Architecture", "Optimized Storage", "User-Centric Design"];
  const stack = ["Figma", "React & Next.js", "Shadcn UI", "MongoDB", "Vercel"];
  return (
    <>
      <PageHeading
        id="case-page"
        route="/work/[slug]"
        title="Case study"
        blurb="Your case studies already follow Overview → Key features → Tech → Challenges → Outcome. Each of those becomes one of Stokt's labelled case-study bands. Shown with Assetive."
      />
      <Spec
        id="case-hero"
        num="C1"
        title="Case study template"
        refNote="/case-study-collection/heron"
        content={[
          "Hero: full-bleed media, bottom gradient, title, tags, and a meta row (Role · Stack · Year · Timeframe · Live site ↗).",
          "( OVERVIEW ): a one-line statement on the left, your overview paragraph on the right.",
          "( KEY FEATURES ): four numbered cells. ( TECH STACK ): chips.",
          "( CHALLENGE ) and ( OUTCOME ): same two-column rhythm as the overview.",
          "( GALLERY ): screens and mockups. Then a big Next project band.",
          "Content lives in MDX or a typed file per project so new case studies are copy-only work.",
        ]}
        motion={[
          "Hero media scales 1.1→1 on load and then parallaxes; the meta row staggers in.",
          "Statements use the shared SplitText line reveal.",
          "Gallery: pinned horizontal scroll (container x tween scrubbed by vertical scroll).",
          "Next project: the cover expands to full screen on click, which is the page transition into the next case (Flip or a clip-path tween).",
        ]}
      >
        <div className="grid gap-3">
          <Frame tone="dark" className="h-80 !p-0">
            <Box tone="dark" label={`${assetive.title} · hero video / screenshot`} className="absolute inset-0 rounded-none border-0" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-20">
              <div className="grid items-end gap-4 md:grid-cols-[1.4fr_repeat(4,1fr)]">
                <div>
                  <p className="text-2xl font-medium">{assetive.title}</p>
                  <p className="font-mono text-[9px] uppercase opacity-60">Smart cloud data storage</p>
                  <div className="mt-2 flex gap-1">
                    {assetive.tags.slice(0, 3).map((t) => (
                      <Chip key={t} tone="dark">
                        {t}
                      </Chip>
                    ))}
                  </div>
                </div>
                {[
                  ["Role", "Design & Engineering [confirm]"],
                  ["Stack", "Next.js · Node · MongoDB"],
                  ["Year", assetive.year],
                  ["Live site", "Visit ↗"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-[9px] opacity-50">{k}</p>
                    <p className="font-mono text-[10px] uppercase">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          </Frame>
          <Frame>
            <Eyebrow className="text-[#0d8a58] opacity-100">Overview</Eyebrow>
            <div className="mt-3 grid gap-6 md:grid-cols-2">
              <p className="text-3xl font-medium leading-tight tracking-[-0.03em]">
                Storage that can recover what you lose.
                <Draft />
              </p>
              <Lines widths={["100%", "96%", "98%", "90%", "94%", "60%"]} className="pt-2" />
            </div>
            <div className="mt-10">
              <Eyebrow className="text-[#0d8a58] opacity-100">Key features</Eyebrow>
              <div className="mt-3 grid gap-3 md:grid-cols-4">
                {features.map((f, i) => (
                  <div key={f} className="rounded-md border border-black/12 p-4">
                    <p className="font-mono text-[10px] text-muted">0{i + 1}</p>
                    <p className="mt-6 text-sm font-medium">{f}</p>
                    <Lines widths={["100%", "80%"]} className="mt-2" />
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-10 text-center">
              <Eyebrow className="text-[#0d8a58] opacity-100">Tech stack</Eyebrow>
              <div className="mt-3 flex flex-wrap justify-center gap-6 font-mono text-xs uppercase">
                {stack.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <div>
                <Eyebrow className="text-[#0d8a58] opacity-100">The challenge</Eyebrow>
                <p className="mt-2 text-xl font-medium tracking-[-0.02em]">
                  Users, files and folders, all changing at once.
                  <Draft />
                </p>
              </div>
              <Lines widths={["100%", "94%", "97%", "50%"]} className="pt-6" />
            </div>
            <div className="mt-10">
              <Eyebrow className="text-[#0d8a58] opacity-100">Gallery</Eyebrow>
              <div className="mt-3 flex gap-3 overflow-hidden">
                <Box label="Screen 01" className="h-44 w-2/3 shrink-0" />
                <Box label="Screen 02" className="h-44 w-1/3 shrink-0" />
                <Box label="Screen 03 →" className="h-44 w-1/3 shrink-0" />
              </div>
            </div>
          </Frame>
          <Frame tone="dark" className="flex items-center justify-between gap-6">
            <div>
              <p className="font-mono text-[10px] uppercase opacity-50">Next project</p>
              <p className="text-4xl font-medium tracking-[-0.03em]">Portfolio v1 →</p>
            </div>
            <Box tone="dark" label="Next cover" className="h-28 w-56" />
          </Frame>
        </div>
      </Spec>
    </>
  );
}

export function AboutPage() {
  const index = ["Introduction", "Work Experience", "Studies", "Technical skills"];
  return (
    <>
      <PageHeading
        id="about-page"
        route="/about"
        title="About"
        blurb="Stokt has no separate about page, but your current one holds a lot of detail worth keeping. Its sticky-sidebar structure stays, restyled with the new type and motion. The home bento links here."
      />
      <Spec
        id="about-layout"
        num="A1"
        title="Sticky profile + long-form"
        refNote="Bento cards, expanded"
        content={[
          `Sticky left: portrait, ${profile.shortName}, ${profile.role}, location + clock, ${profile.languages.join(", ")}, Schedule a call, socials, and a section index (${index.join(", ")}).`,
          "Right: bio, then three experience entries with all their highlights, then studies, skills and toolbox.",
        ]}
        motion={[
          "Index item highlights as its section crosses the centre (ScrollTrigger onToggle).",
          "Percentages inside the highlights are wrapped and turn accent as they enter.",
          "Each experience block slides in, and its period label counts through the years.",
        ]}
      >
        <Frame>
          <div className="grid gap-8 md:grid-cols-[15rem_1fr]">
            <aside className="space-y-4">
              <Box label="Portrait" className="aspect-square" />
              <div>
                <p className="text-xl font-medium">{profile.shortName}</p>
                <p className="text-sm text-ink/60">{profile.role}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {profile.socials.map((s) => (
                  <Btn key={s.label}>{s.label}</Btn>
                ))}
              </div>
              <ul className="space-y-1.5 border-t border-black/10 pt-4 text-[12px]">
                {index.map((i, n) => (
                  <li key={i} className={cx(n === 1 ? "text-ink" : "text-ink/45")}>
                    {n === 1 ? "● " : "○ "}
                    {i}
                  </li>
                ))}
              </ul>
            </aside>
            <div className="space-y-8">
              <p className="max-w-xl text-lg leading-snug">{profile.bio}</p>
              <div>
                <Eyebrow>Work experience</Eyebrow>
                {experience.map((e) => (
                  <div key={e.company} className="mt-4 border-t border-black/10 pt-4">
                    <div className="flex justify-between gap-4">
                      <p className="text-base font-medium">{e.company}</p>
                      <p className="font-mono text-[10px] text-ink/55">{e.period}</p>
                    </div>
                    <p className="text-[11px] text-[#0d8a58]">{e.role}</p>
                    <Lines widths={["96%", "88%", "92%"]} className="mt-3" />
                  </div>
                ))}
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {studies.map((s) => (
                  <div key={s.school} className="rounded-md border border-black/12 p-4">
                    <p className="text-sm font-medium">{s.school}</p>
                    <p className="text-[11px] text-ink/55">{s.detail}</p>
                  </div>
                ))}
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {services.map((s) => (
                  <div key={s.title} className="rounded-md border border-black/12 p-4">
                    <p className="text-sm font-medium">{s.tool}</p>
                    <p className="mt-1 text-[11px] text-ink/55">{s.body}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {toolbox.map((t) => (
                  <Chip key={t}>{t}</Chip>
                ))}
              </div>
            </div>
          </div>
        </Frame>
      </Spec>
    </>
  );
}

export function GalleryPage() {
  const heights = ["h-40", "h-56", "h-32", "h-48", "h-36", "h-52"];
  return (
    <>
      <PageHeading
        id="gallery-page"
        route="/gallery"
        title="Gallery"
        blurb={`Your ${gallery.length} photos, kept as their own page. Three columns moving at different speeds give it depth without changing the content.`}
      />
      <Spec
        id="gallery-grid"
        num="G1"
        title="Parallax columns + lightbox"
        refNote="(new; no Stokt equivalent)"
        content={[
          `Header "Gallery" + "( ${gallery.length} frames )".`,
          "Three-column masonry; the middle column is offset so the grid reads as staggered.",
          "Click opens a full-screen lightbox with prev/next and Esc to close.",
        ]}
        motion={[
          "Columns scrub at different rates (yPercent −10 / +12 / −6).",
          "Each image reveals with clip-path and a slight scale down.",
          "Lightbox uses GSAP Flip from the thumbnail to full screen and back.",
        ]}
      >
        <Frame>
          <div className="flex items-baseline justify-between">
            <p className="text-5xl font-medium tracking-[-0.04em]">Gallery</p>
            <Eyebrow>{gallery.length} frames</Eyebrow>
          </div>
          <div className="mt-6 grid h-[26rem] grid-cols-3 gap-3 overflow-hidden">
            {[0, 1, 2].map((col) => (
              <div key={col} className={cx("flex flex-col gap-3", col === 1 && "-mt-16")}>
                {heights.map((h, i) => (
                  <Box
                    key={i}
                    label={`img-${String(((i * 3 + col) % gallery.length) + 1).padStart(2, "0")}`}
                    className={cx(h, "shrink-0")}
                  />
                ))}
              </div>
            ))}
          </div>
        </Frame>
      </Spec>
    </>
  );
}
