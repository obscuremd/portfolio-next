import { experience, impact, profile, projects, services, stats, studies, toolbox } from "@/content/site";
import { Box, Btn, Chip, Draft, Eyebrow, Frame, Lines, PageHeading, Spec, cx } from "./primitives";

const featured = projects.filter((p) => p.featured);
const clients = ["Euro 65 Motors", "Endevops", "Bira Solutions", "BCCastings", "BCGym", "Pinoy", "Assetive"];

export function HomeSections() {
  return (
    <>
      <PageHeading
        id="home"
        route="/"
        title="Home"
        blurb="One long scroll that alternates dark and paper sections like Stokt, but every block is filled with your story: hero, logos, stacked work, what you do, an about bento, measured impact, experience, then a big contact moment and a reveal footer."
      />

      <Spec
        id="preloader"
        num="H0"
        title="Preloader"
        refNote="hero-preloader"
        content={[
          "Full-screen ink panel with your name in the middle and a mono counter 000→100 bottom-right.",
          "Shown once per session (sessionStorage flag) so return visits go straight to the hero.",
        ]}
        motion={[
          "Timeline: counter tween with snap: { textContent: 1 } over ~1.6s.",
          "Name chars rise from yPercent 100 (SplitText chars + mask), stagger 0.03.",
          "Panel exits yPercent -100 with expo.inOut; hero timeline is nested at the exit label so the two overlap.",
        ]}
      >
        <Frame tone="dark" className="h-56">
          <div className="grid h-full place-items-center">
            <p className="text-3xl font-medium uppercase tracking-[-0.03em] md:text-4xl">{profile.shortName}</p>
          </div>
          <p className="absolute bottom-5 left-6 font-mono text-[10px] uppercase opacity-50">( {profile.role} )</p>
          <p className="absolute bottom-4 right-6 font-mono text-2xl opacity-80">064</p>
        </Frame>
      </Spec>

      <Spec
        id="hero"
        num="H1"
        title="Navigation + Hero"
        refNote="floating nav + Desktop-Hero"
        content={[
          `Nav: wordmark "${profile.shortName}" left; Work · About · Gallery centre; live Lagos clock (from your current site) + "Let's talk" button right.`,
          `Eyebrow "( ${profile.title} )", big uppercase headline, then your intro line: "${profile.intro}"`,
          "Buttons: View work (scrolls to H3) and Resume (/cv.pdf).",
          "Right half: hero visual slot. Options: treated portrait, a 3D mark of your initials, or a WebGL blob in the accent green.",
          "Background: ink to deep-green glow, carried over from the current site in place of Stokt's orange.",
          `Bottom corners: "Scroll for more ↓" and "${profile.location} · GMT+1".`,
        ]}
        motion={[
          "Nav hides on scroll down and returns on scroll up (ScrollTrigger onUpdate, self.direction), with a blur backdrop once past the hero.",
          "Headline: SplitText lines with mask, yPercent 110→0, expo.out, stagger 0.08.",
          "Visual: scale 1.15→1 on enter, then yPercent 20 scrubbed as you scroll; mouse tilt with gsap.quickTo.",
          "Buttons: roll-text hover (label duplicated, both slide up 100%), the same pattern as Stokt's triple-stacked labels.",
          "Hero content drifts up and fades (scrub) while the next section slides over it.",
        ]}
      >
        <Frame tone="dark" className="h-[34rem] !p-0">
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_10%,rgba(46,229,157,0.22),transparent_55%)]"
          />
          {/* nav */}
          <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 backdrop-blur">
            <span className="text-sm font-medium">{profile.shortName}</span>
            <span className="hidden gap-5 font-mono text-[10px] uppercase md:flex">
              <span>Work</span>
              <span>About</span>
              <span>Gallery</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[10px] opacity-70">LAGOS 15:42</span>
              <Btn solid tone="dark">
                Let&apos;s talk →
              </Btn>
            </span>
          </div>
          {/* hero body */}
          <div className="absolute inset-0 grid grid-cols-12 items-center gap-4 px-6 pt-10">
            <div className="col-span-12 md:col-span-6">
              <Eyebrow>{profile.title}</Eyebrow>
              <h4 className="mt-3 text-4xl font-medium uppercase leading-[0.95] tracking-[-0.03em] md:text-5xl">
                I design &amp; build
                <br />
                fast web products
                <Draft />
              </h4>
              <p className="mt-4 max-w-sm text-xs leading-relaxed text-white/65">{profile.intro}</p>
              <div className="mt-5 flex gap-2">
                <Btn solid tone="dark">
                  View work →
                </Btn>
                <Btn tone="dark">Resume</Btn>
              </div>
            </div>
            <Box
              tone="dark"
              label="Hero visual · portrait / 3D initials / WebGL"
              className="col-span-6 hidden h-[26rem] md:block"
            />
          </div>
          <p className="absolute bottom-4 left-6 font-mono text-[10px] opacity-60">Scroll for more ↓</p>
          <p className="absolute bottom-4 right-6 font-mono text-[10px] opacity-60">
            {profile.location} · GMT+1
          </p>
        </Frame>
      </Spec>

      <Spec
        id="logos"
        num="H2"
        title="Logo marquee"
        refNote="Client-Section ( MOVING FORWARD TOGETHER )"
        content={[
          `Eyebrow "( BUILT WITH & FOR )".`,
          `Wordmarks of the teams and products you've shipped with: ${clients.join(", ")}.`,
          "Monochrome logos so mixed brand colours sit quietly on paper.",
        ]}
        motion={[
          "Seamless infinite loop (GSAP horizontalLoop helper, duplicated row).",
          "ScrollTrigger.getVelocity() nudges timeScale, and scrolling up reverses direction.",
          "Edge fade with a CSS mask-image gradient.",
        ]}
      >
        <Frame>
          <Eyebrow>Built with &amp; for</Eyebrow>
          <div className="mt-5 flex gap-3 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
            {clients.map((c) => (
              <div
                key={c}
                className="grid h-14 min-w-36 place-items-center rounded-md border border-dashed border-black/20 font-mono text-[10px] uppercase text-black/50"
              >
                {c}
              </div>
            ))}
          </div>
        </Frame>
      </Spec>

      <Spec
        id="work"
        num="H3"
        title="Selected work: stacked cards"
        refNote="Featured Projects CMS (sticky card deck)"
        content={[
          `Eyebrow "( SELECTED WORK )", heading, and an "All work →" button on the right.`,
          `Five cards, one per project: ${featured.map((p) => p.title).join(", ")}.`,
          "Each card is a full-bleed cover with the title and tag chips bottom-left. It opens the case study, or the live site if there is no case study yet.",
          "Needs covers for Euro 65, Pinoy and BCCastings (screens or device mockups like Stokt's).",
        ]}
        motion={[
          "Section pinned for about (cards × 100vh). Each card enters from yPercent 100 and covers the previous one.",
          "Cards underneath scale to 0.92 − i·0.02, shift up 18px each and dim, which builds the peeking deck.",
          "Cover image counter-parallax inside each card (yPercent −10→10).",
          'Custom cursor pill "VIEW CASE" follows the pointer via gsap.quickTo(x/y).',
        ]}
      >
        <Frame>
          <div className="flex items-end justify-between gap-4">
            <div>
              <Eyebrow>Selected work</Eyebrow>
              <h4 className="mt-2 text-3xl font-medium tracking-[-0.03em] md:text-4xl">
                Products, shipped.
                <Draft />
              </h4>
            </div>
            <Btn solid>All work →</Btn>
          </div>
          <div className="relative mx-auto mt-8 max-w-3xl pt-10">
            {[3, 2, 1].map((i) => (
              <div
                key={i}
                className="absolute inset-x-0 top-0 h-16 rounded-md border border-black/15 bg-black/[0.06]"
                style={{ transform: `translateY(${(3 - i) * 12}px) scale(${1 - i * 0.04})` }}
              />
            ))}
            <div className="relative">
              <Box label={`${featured[0].title} · cover image / video`} className="h-80" />
              <div className="absolute bottom-4 left-4">
                <p className="text-lg font-medium">{featured[0].title}</p>
                <div className="mt-1 flex gap-1">
                  {featured[0].tags.slice(0, 3).map((t) => (
                    <Chip key={t}>{t}</Chip>
                  ))}
                </div>
              </div>
              <span className="absolute right-10 top-16 rounded-full bg-ink px-3 py-1.5 font-mono text-[9px] uppercase text-paper">
                View case
              </span>
            </div>
          </div>
          <p className="mt-4 text-center font-mono text-[10px] uppercase text-muted">
            Card order: {featured.map((p) => p.title).join(" → ")}
          </p>
        </Frame>
      </Spec>

      <Spec
        id="services"
        num="H4"
        title="What I do"
        refNote="Services Section (dark, 3 media cards)"
        content={[
          `Eyebrow "( WHAT I DO )", heading, and your line "I build fast, scalable web apps with clean, maintainable code."`,
          `Three cards from your technical skills: ${services.map((s) => `${s.title} (${s.tool})`).join(", ")}.`,
          "Each card gets a looping visual (3D object or a short screen-capture) with the title bottom-left; your skill description shows on hover.",
        ]}
        motion={[
          "Cards stagger in (y 60, autoAlpha 0), one ScrollTrigger batch.",
          "Hover: title turns accent, the card's video plays (paused otherwise), description slides up from under the title.",
          '"See projects" cursor pill, the same component as the work section.',
        ]}
      >
        <Frame tone="dark">
          <Eyebrow>What I do</Eyebrow>
          <h4 className="mt-2 text-3xl font-medium tracking-[-0.03em] md:text-4xl">
            Design to deployment.
            <Draft />
          </h4>
          <Lines tone="dark" widths={["42%", "36%"]} className="mt-3" />
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {services.map((s, i) => (
              <div key={s.title} className="relative">
                <Box tone="dark" label={`${s.tool} · 3D / video loop`} className="h-72" />
                <div className="absolute bottom-4 left-4">
                  <p className={cx("text-base font-medium", i === 0 && "text-accent")}>{s.title}</p>
                  <p className="font-mono text-[9px] uppercase opacity-50">{s.tool}</p>
                </div>
                {i === 0 && (
                  <span className="absolute right-5 top-6 rounded bg-paper px-2 py-1 font-mono text-[9px] uppercase text-ink">
                    See projects ▸
                  </span>
                )}
              </div>
            ))}
          </div>
        </Frame>
      </Spec>

      <Spec
        id="about"
        num="H5"
        title="About bento"
        refNote="About Us Section (Bento-Grid)"
        content={[
          `Stats column: ${stats.map((s) => `${s.value} ${s.label}`).join(" · ")}. Numbers need your confirmation.`,
          "Currently card: your two active lead roles (Bira Solutions and Euro 65 Motors).",
          `Location card: "Based in ${profile.location}", a green "Available worldwide" dot and the live clock.`,
          "Bio card, in place of Stokt's founder card: portrait, name, role, your bio and a Schedule a call link.",
          `Studies card: ${studies.map((s) => s.school).join(" and ")}.`,
          `Toolbox strip: ${toolbox.join(", ")}.`,
        ]}
        motion={[
          "Cells reveal with clip-path inset(100% 0 0 0)→inset(0), stagger 0.08 in a batch.",
          "Stats count up from 0 on enter (textContent tween with snap).",
          "Portrait: slight scale on hover plus a grain overlay; availability dot pulses (yoyo repeat).",
          "Toolbox icons loop as a marquee and pause on hover.",
        ]}
      >
        <Frame tone="dark">
          <Eyebrow>About</Eyebrow>
          <div className="mt-5 grid gap-3 md:grid-cols-4">
            <div className="grid gap-3">
              {stats.map((s) => (
                <div key={s.label} className="rounded-md border border-white/12 p-4">
                  <p className="text-3xl font-medium">{s.value}</p>
                  <p className="font-mono text-[9px] uppercase opacity-50">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-col justify-between rounded-md border border-white/12 p-4">
              <Box tone="dark" label="Visual" className="h-32" />
              <div className="mt-3">
                <p className="font-mono text-[9px] uppercase opacity-50">Currently</p>
                <p className="mt-1 text-sm">Lead Engineer &amp; PM · Bira Solutions, Euro 65 Motors</p>
              </div>
            </div>
            <div className="relative flex flex-col items-center justify-center gap-2 rounded-md border border-white/12 p-6 md:col-span-2">
              <p className="text-lg">Based in {profile.location}</p>
              <p className="flex items-center gap-2 font-mono text-[10px] uppercase">
                <span className="size-2 rounded-full bg-accent" /> Available worldwide
              </p>
              <p className="font-mono text-[10px] opacity-50">15:42:07 · Africa/Lagos</p>
              <Box tone="dark" label="Globe / map visual" className="mt-2 h-24 w-full" />
            </div>
            <div className="grid gap-4 rounded-md border border-white/12 p-4 md:col-span-3 md:grid-cols-[14rem_1fr]">
              <div className="relative">
                <Box tone="dark" label="Portrait" className="h-56" />
                <div className="absolute bottom-3 left-3">
                  <p className="text-sm font-medium">{profile.shortName}</p>
                  <p className="font-mono text-[9px] uppercase opacity-60">{profile.role}</p>
                </div>
              </div>
              <div>
                <p className="text-base">Hi, I&apos;m {profile.firstName}</p>
                <p className="mt-2 max-w-md text-[11px] leading-relaxed text-white/60">{profile.bio}</p>
                <p className="mt-4 font-mono text-[10px] uppercase text-accent">Schedule a call →</p>
              </div>
            </div>
            <div className="rounded-md border border-white/12 p-4">
              <p className="font-mono text-[9px] uppercase opacity-50">Studies</p>
              {studies.map((s) => (
                <div key={s.school} className="mt-3">
                  <p className="text-sm">{s.school}</p>
                  <p className="text-[11px] opacity-50">{s.detail}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 overflow-hidden rounded-md border border-white/12 p-4 md:col-span-4">
              <div className="shrink-0">
                <p className="text-sm">Everyday toolbox</p>
                <p className="text-[10px] opacity-50">What I build with.</p>
              </div>
              <div className="flex gap-2">
                {toolbox.map((t) => (
                  <span
                    key={t}
                    className="grid size-12 shrink-0 place-items-center rounded-md border border-white/12 text-center font-mono text-[8px] uppercase opacity-70"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Frame>
      </Spec>

      <Spec
        id="impact"
        num="H6"
        title="Impact (in place of testimonials)"
        refNote="( TESTIMONIALS ) draggable card rail"
        content={[
          "You have no testimonials yet, but your experience has hard numbers, so each card is one result: big figure, what changed, and the project.",
          `${impact.length} cards: ${impact.map((i) => i.value).join(", ")}.`,
          "Ask Euro 65, Bira and Endevops for a line or two each, then mix quote cards into the same rail.",
        ]}
        motion={[
          "Draggable (type x) + InertiaPlugin with bounds, so the rail flicks and settles.",
          "Cards sit on a zig-zag (alternating y offsets) and parallax slightly on scroll.",
          'Round "DRAG" cursor scales in while over the rail.',
          "Figures count up the first time each card enters the viewport.",
        ]}
      >
        <Frame className="!px-0">
          <div className="px-6 text-center">
            <Eyebrow>Impact</Eyebrow>
            <h4 className="mt-2 text-3xl font-medium tracking-[-0.03em] md:text-4xl">
              Results, not adjectives<span className="text-accent">*</span>
              <Draft />
            </h4>
            <p className="font-mono text-[10px] uppercase text-[#0d8a58]">*Measured on shipped products</p>
          </div>
          <div className="relative mt-8 flex gap-3 overflow-hidden pl-6">
            {impact.slice(0, 6).map((m, i) => (
              <div
                key={m.label}
                className="w-56 shrink-0 rounded-md bg-ink p-4 text-paper"
                style={{ marginTop: i % 2 ? 48 : 0 }}
              >
                <p className="text-3xl font-medium">{m.value}</p>
                <p className="mt-1 text-xs text-white/70">{m.label}</p>
                <p className="mt-6 font-mono text-[9px] uppercase text-white/40">{m.source}</p>
              </div>
            ))}
            <span className="absolute left-[46%] top-1/2 grid size-12 place-items-center rounded-full bg-ink font-mono text-[9px] text-paper ring-2 ring-paper">
              DRAG
            </span>
          </div>
        </Frame>
      </Spec>

      <Spec
        id="experience"
        num="H7"
        title="Experience table"
        refNote="( AWARDS & RECOGNITIONS ) hover table"
        content={[
          "Rows: Company / Role / Period / ↗. Three jobs, then your two studies as muted rows.",
          "Clicking a row expands it in place to show that job's highlights (the bullet points from your About page).",
        ]}
        motion={[
          "Rows slide in with a stagger and a hairline border that draws left→right (scaleX).",
          "Hover: accent fill wipes up from the bottom (scaleY 0→1, transformOrigin bottom) and text flips to ink.",
          "Expand: height auto tween plus a bullet stagger, with ScrollTrigger.refresh() after so pins below stay correct.",
        ]}
      >
        <Frame>
          <Eyebrow>Experience</Eyebrow>
          <h4 className="mt-2 text-3xl font-medium tracking-[-0.03em] md:text-4xl">
            Where I&apos;ve led<span className="text-accent">*</span>
            <Draft />
          </h4>
          <p className="font-mono text-[10px] uppercase text-[#0d8a58]">*And what changed</p>
          <div className="mt-6 text-[12px]">
            {experience.map((e, i) => (
              <div
                key={e.company}
                className={cx(
                  "grid grid-cols-[1.2fr_1.6fr_1fr_auto] gap-4 border-t border-black/10 px-2 py-2.5",
                  i === 1 && "bg-accent text-ink",
                )}
              >
                <span>{e.company}</span>
                <span>{e.role}</span>
                <span>{e.period}</span>
                <span>↗</span>
              </div>
            ))}
            {studies.map((s) => (
              <div
                key={s.school}
                className="grid grid-cols-[1.2fr_1.6fr_1fr_auto] gap-4 border-t border-black/10 px-2 py-2.5 text-black/45"
              >
                <span>{s.school}</span>
                <span>{s.detail.replace(".", "")}</span>
                <span>Studies</span>
                <span />
              </div>
            ))}
          </div>
        </Frame>
      </Spec>

      <Spec
        id="cta"
        num="H8"
        title="Big contact moment"
        refNote="( SERIOUSLY ) LET'S CUT THE BS"
        content={[
          `Your current CTA, "${profile.cta.heading}", tightened into two giant lines.`,
          `Sub-line: "${profile.cta.body}"`,
          `Buttons: "${profile.cta.button}" (mailto) and "Schedule a call".`,
        ]}
        motion={[
          "SplitText chars scrubbed in as the section enters (yPercent 100, rotate 6°, stagger 0.02).",
          "A small accent glyph (✳ or your mark) spins with scroll velocity.",
          "Magnetic buttons: quickTo toward the pointer within an 80px radius.",
        ]}
      >
        <Frame className="py-14 text-center">
          <Eyebrow>Ready?</Eyebrow>
          <p className="mt-3 text-5xl font-medium uppercase leading-[0.9] tracking-[-0.04em] md:text-7xl">
            Let&apos;s build
            <br />
            the next thing<span className="text-accent">✳</span>
            <Draft />
          </p>
          <p className="mx-auto mt-5 max-w-sm text-xs text-ink/60">{profile.cta.body}</p>
          <div className="mt-5 flex justify-center gap-2">
            <Btn solid>{profile.cta.button} →</Btn>
            <Btn>Schedule a call</Btn>
          </div>
        </Frame>
      </Spec>

      <Spec
        id="footer"
        num="H9"
        title="Reveal footer"
        refNote="Footer over full-bleed video"
        content={[
          `Left: "${profile.shortName}" large, ${profile.location}, ${profile.email}.`,
          "Columns: Index (Home, Work, About, Gallery) · Resources (Resume, Case studies, Schedule a call) · Socials (GitHub, LinkedIn, Email).",
          "Background: full-bleed loop. A slow pan across your gallery photos works and needs no new assets.",
          "Bottom: © 2026 Erhenede Daniel, plus Back to top.",
        ]}
        motion={[
          "Footer is fixed under the page; main gets margin-bottom equal to its height so the content lifts off it.",
          "Alternative: yPercent −40→0 scrubbed parallax if fixed causes issues on mobile.",
          "Back to top calls lenis.scrollTo(0) with a long ease.",
        ]}
      >
        <Frame tone="dark" className="h-80 !p-0">
          <Box tone="dark" label="Full-bleed video / photo loop" className="absolute inset-0 rounded-none border-0" />
          <div className="relative grid grid-cols-2 gap-6 p-6 md:grid-cols-5">
            <div className="col-span-2">
              <p className="text-2xl font-medium">{profile.shortName}</p>
              <p className="mt-1 text-[11px] opacity-60">{profile.location}</p>
              <p className="text-[11px] opacity-60">{profile.email}</p>
            </div>
            {[
              ["Index", "Home", "Work", "About", "Gallery"],
              ["Resources", "Resume", "Case studies", "Schedule a call"],
              ["Socials", ...profile.socials.map((s) => `${s.label} ↗`)],
            ].map(([head, ...items]) => (
              <div key={head} className="text-[11px]">
                <p className="mb-2 opacity-90">{head}</p>
                {items.map((it) => (
                  <p key={it} className="opacity-55">
                    {it}
                  </p>
                ))}
              </div>
            ))}
          </div>
          <div className="absolute inset-x-6 bottom-4 flex justify-between font-mono text-[10px] opacity-60">
            <span>© 2026 {profile.shortName}</span>
            <span>Back to top ↑</span>
          </div>
        </Frame>
      </Spec>
    </>
  );
}
