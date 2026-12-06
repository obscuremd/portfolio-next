import { PageHeading } from "./primitives";

const mapping: [string, string, string][] = [
  ["Floating pill nav + EN / Reach out", "Floating nav + live Lagos clock / Let's talk", "Nav + clock on current site"],
  ["Hero: 3D logo, MOVING BRANDS FORWARD", "Hero: visual slot, your headline + intro", "Home hero"],
  ["Client logo marquee", "Built with & for: companies + products", "Experience entries"],
  ["Featured work stacked deck", "Selected work stacked deck (5)", "Work page + experience"],
  ["Services: 3 media cards", "What I do: Design / Frontend / Backend", "Technical skills"],
  ["About bento: stats, founder, location, toolbox", "About bento: stats, bio, Lagos, studies, toolbox", "About page"],
  ["Testimonials drag rail", "Impact drag rail (metrics), quotes later", "Experience bullet metrics"],
  ["Awards table", "Experience table, expandable", "Work experience + studies"],
  ["LET'S CUT THE BS CTA", "Let's build the next thing CTA", "Home CTA block"],
  ["Footer over video", "Reveal footer over gallery loop", "Footer + socials + gallery"],
  ["Case study collection + archive", "/work grid + archive", "Work page"],
  ["Case study: hero, intro, credits, stack, gallery, next", "Case study: hero, overview, features, stack, challenge, outcome, gallery, next", "/work/assetive, /work/portfolio"],
];

const motionSystem: [string, string][] = [
  ["Smooth scroll", "Lenis on gsap.ticker, synced to ScrollTrigger. Already wired in src/components/providers/smooth-scroll.tsx."],
  ["Text reveal", "One <Reveal> component: SplitText lines + mask, yPercent 110→0, expo.out 1.1s, stagger 0.08, triggered at top 85%."],
  ["Roll buttons", "Two stacked labels; hover moves both yPercent −100 in 0.45s (power3.out)."],
  ["Context cursor", "Single fixed pill; sections set its label (VIEW CASE / DRAG / SEE PROJECTS) via data-cursor; x/y via gsap.quickTo."],
  ["Nav", "ScrollTrigger on the whole page; hide (yPercent −120) on down, show on up; solid backdrop after the hero."],
  ["Marquees", "horizontalLoop helper with velocity-linked timeScale; used for logos and toolbox."],
  ["Pinned stories", "Work deck (H3) and case-study gallery: pin + scrub; call ScrollTrigger.refresh() after fonts/images load."],
  ["Page transitions", "Ink panel wipes up with the next route name, then lifts. Client wrapper around Link plus router events; Cache Components keeps old routes in <Activity>, so useGSAP cleanup must revert triggers on hide."],
  ["Preloader", "Once per session; nested hero timeline starts at the preloader's exit label."],
  ["Reduced motion", "gsap.matchMedia: under prefers-reduced-motion, every reveal becomes a short opacity fade, pins become normal flow, and Lenis is off."],
];

const swatches = [
  { name: "Ink", hex: "#0A0A0A", cls: "bg-ink" },
  { name: "Graphite", hex: "#161616", cls: "bg-graphite" },
  { name: "Paper", hex: "#F2F0EB", cls: "bg-paper border border-line" },
  { name: "Muted", hex: "#8A877F", cls: "bg-muted" },
  { name: "Accent", hex: "#2EE59D", cls: "bg-accent" },
  { name: "Accent deep", hex: "#0F3B2A", cls: "bg-accent-deep" },
];

const questions = [
  "Hero headline: keep the draft or write your own? It is the most important line on the site.",
  "Stats in the about bento (3+ years, 7+ products, 3 teams): confirm or replace.",
  "Covers for Euro 65 Inventory, Pinoy and BCCastings: can you share screenshots, or are any under NDA?",
  "Can you get 2–3 short quotes from Euro 65, Bira or Endevops to mix into the impact rail?",
  "Hero visual: portrait, 3D initials, or a WebGL shape?",
  "Keep the gallery as its own page, or fold it into the footer loop and about page only?",
  "Booking link for Schedule a call (cal.com username?).",
  "Fonts: Geist / Geist Mono are free stand-ins for Stokt's PP Neue Montreal / PP Supply Mono. Buy the PP pair, or stay on Geist?",
];

export function Overview() {
  return (
    <section id="overview" className="scroll-mt-16">
      <h2 className="text-sm font-medium uppercase tracking-wide text-muted">Section mapping</h2>
      <p className="mt-2 max-w-2xl text-ink/70">
        Each Stokt section, what it becomes on your site, and where its content comes from on your current portfolio.
      </p>
      <div className="mt-5 overflow-x-auto rounded-lg border border-line bg-white/50">
        <table className="w-full min-w-[44rem] text-left text-[13px]">
          <thead className="font-mono text-[10px] uppercase text-muted">
            <tr>
              <th className="px-4 py-3 font-normal">Stokt layout</th>
              <th className="px-4 py-3 font-normal">Your version</th>
              <th className="px-4 py-3 font-normal">Content source</th>
            </tr>
          </thead>
          <tbody>
            {mapping.map(([a, b, c]) => (
              <tr key={a} className="border-t border-line">
                <td className="px-4 py-2.5 text-ink/55">{a}</td>
                <td className="px-4 py-2.5">{b}</td>
                <td className="px-4 py-2.5 text-ink/55">{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function SystemSections() {
  return (
    <>
      <PageHeading
        id="system"
        route="global"
        title="Motion system & tokens"
        blurb="The reusable pieces behind every section, so each animation is built once and reused."
      />
      <div className="grid gap-8 py-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h3 className="mb-3 font-mono text-[10px] uppercase text-muted">Motion primitives</h3>
          <dl className="divide-y divide-line rounded-lg border border-accent/50 bg-accent/[0.05]">
            {motionSystem.map(([k, v]) => (
              <div key={k} className="grid gap-1 px-4 py-3 md:grid-cols-[9rem_1fr]">
                <dt className="text-sm font-medium">{k}</dt>
                <dd className="text-[13px] leading-snug text-ink/75">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="space-y-8">
          <div>
            <h3 className="mb-3 font-mono text-[10px] uppercase text-muted">Palette</h3>
            <div className="grid grid-cols-3 gap-3">
              {swatches.map((s) => (
                <div key={s.name}>
                  <div className={`h-14 rounded-md ${s.cls}`} />
                  <p className="mt-1 text-[12px]">{s.name}</p>
                  <p className="font-mono text-[10px] text-muted">{s.hex}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-3 font-mono text-[10px] uppercase text-muted">Type</h3>
            <div className="space-y-3 rounded-lg border border-line bg-white/50 p-4">
              <p className="text-5xl font-medium uppercase leading-none tracking-[-0.04em]">Display</p>
              <p className="font-mono text-[10px] text-muted">Geist 500 · clamp(3rem, 9vw, 8.5rem) · uppercase · −3%</p>
              <p className="text-3xl font-medium tracking-[-0.03em]">Section heading</p>
              <p className="font-mono text-[10px] text-muted">Geist 500 · 60px · −2%</p>
              <p className="text-base">Body copy for intros and case studies.</p>
              <p className="font-mono text-[10px] text-muted">Geist 400 · 16px / 1.5</p>
              <p className="font-mono text-xs uppercase">( Eyebrow label )</p>
              <p className="font-mono text-[10px] text-muted">Geist Mono · 12px · uppercase</p>
            </div>
          </div>
        </div>
      </div>
      <div className="pb-16">
        <h3 className="mb-3 font-mono text-[10px] uppercase text-muted">Open questions for you</h3>
        <ol className="list-decimal space-y-1.5 pl-5 text-[14px] text-ink/80">
          {questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      </div>
    </>
  );
}
