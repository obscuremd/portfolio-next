import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HorizontalGallery } from "@/components/case/horizontal-gallery";
import { NextProject } from "@/components/case/next-project";
import { MediaView } from "@/components/media/media-view";
import { FadeIn } from "@/components/motion/fade-in";
import { Marquee } from "@/components/motion/marquee";
import { MediaReveal } from "@/components/motion/media-reveal";
import { RevealText } from "@/components/motion/reveal-text";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { getProject, getProjectSlugs, getProjects } from "@/lib/data";
import { asMedia } from "@/lib/utils";
import type { Media } from "@/payload-types";

export async function generateStaticParams() {
  const slugs = await getProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  const cover = asMedia(project.cover);
  return {
    title: project.title,
    description: project.summary,
    openGraph: cover?.url ? { images: [cover.url] } : undefined,
  };
}

function Statement({ label, statement, body }: { label: string; statement?: string | null; body?: string | null }) {
  if (!statement && !body) return null;
  return (
    <div className="grid gap-8 border-t border-[var(--line)] pt-8 md:grid-cols-12">
      <Eyebrow className="md:col-span-3">{label}</Eyebrow>
      <div className="md:col-span-9">
        {statement && (
          <RevealText as="p" className="text-h2 font-medium">
            {statement}
          </RevealText>
        )}
        {body && <p className="mt-6 max-w-2xl whitespace-pre-line text-lead text-[var(--muted-fg)]">{body}</p>}
      </div>
    </div>
  );
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProject(slug), getProjects()]);
  if (!project?.caseStudy?.enabled) notFound();

  const cs = project.caseStudy;
  const cover = asMedia(project.coverVideo) ?? asMedia(project.cover);
  const gallery = (cs.gallery ?? []).map((m) => asMedia(m)).filter((m): m is Media => Boolean(m));
  const cases = all.filter((p) => p.caseStudy?.enabled);
  const next = cases.length > 1 ? cases[(cases.findIndex((p) => p.id === project.id) + 1) % cases.length] : null;

  const meta = [
    { label: "Client", value: project.client || "Personal" },
    { label: "Role", value: project.role },
    { label: "Year", value: project.year },
    { label: "Timeframe", value: project.timeframe },
  ].filter((m) => m.value);

  return (
    <article>
      <Section settings={{ theme: "light", spacing: "none" }} as="header">
        <Container className="pb-10 pt-36 md:pt-48">
          <Eyebrow>Case study</Eyebrow>
          <RevealText
            as="h1"
            immediate
            className="mt-5 text-title font-medium"
          >
            {project.title}
          </RevealText>
          {project.subtitle && (
            <RevealText as="p" immediate delay={0.2} className="mt-5 max-w-2xl text-h3 text-[var(--muted-fg)]">
              {project.subtitle}
            </RevealText>
          )}
          <FadeIn className="mt-14 grid grid-cols-2 gap-6 border-t border-[var(--line)] pt-6 md:grid-cols-5">
            {meta.map((m) => (
              <div key={m.label}>
                <p className="font-mono text-[11px] uppercase text-[var(--muted-fg)]">{m.label}</p>
                <p className="mt-2">{m.value}</p>
              </div>
            ))}
            {project.liveUrl && (
              <div className="col-span-2 flex md:col-span-1 md:justify-end">
                <RollButton href={project.liveUrl} label="Visit live site" />
              </div>
            )}
          </FadeIn>
        </Container>
        <Container>
          <MediaReveal className="aspect-[16/10] rounded-xl bg-graphite md:aspect-[21/10]" parallax={14}>
            <MediaView media={cover} fallbackTitle={project.title} fallbackSubtitle={project.subtitle} priority />
          </MediaReveal>
        </Container>
      </Section>

      <Section settings={{ theme: "light" }}>
        <Container className="space-y-20 md:space-y-28">
          <Statement label="Overview" statement={cs.overview?.statement} body={cs.overview?.body || project.summary} />

          {!!cs.features?.length && (
            <div className="grid gap-8 border-t border-[var(--line)] pt-8 md:grid-cols-12">
              <Eyebrow className="md:col-span-3">What it does</Eyebrow>
              <FadeIn className="grid gap-x-8 gap-y-10 sm:grid-cols-2 md:col-span-9">
                {cs.features.map((f, i) => (
                  <div key={f.id ?? i}>
                    <span className="font-mono text-[11px] text-accent-deep">{String(i + 1).padStart(2, "0")}</span>
                    <p className="mt-2 text-h3 font-medium">{f.title}</p>
                    {f.body && <p className="mt-2 text-[var(--muted-fg)]">{f.body}</p>}
                  </div>
                ))}
              </FadeIn>
            </div>
          )}

          <Statement label="The challenge" statement={cs.challenge?.statement} body={cs.challenge?.body} />
        </Container>
      </Section>

      {!!cs.stack?.length && (
        <Section settings={{ theme: "dark", spacing: "compact" }} className="overflow-hidden">
          <Container>
            <Eyebrow>Built with</Eyebrow>
          </Container>
          <Marquee speed={40} className="mt-8">
            {cs.stack.map((s) => (
              <span key={s} className="mx-6 inline-flex items-center gap-6 text-h2 font-medium">
                {s}
                <span className="text-[0.5em] text-accent">✳</span>
              </span>
            ))}
          </Marquee>
        </Section>
      )}

      {!!gallery.length && (
        <Section settings={{ theme: "dark", spacing: "none" }}>
          <HorizontalGallery images={gallery} title={project.title} />
        </Section>
      )}

      {(cs.outcome?.statement || cs.outcome?.body) && (
        <Section settings={{ theme: "light" }}>
          <Container>
            <Statement label="Outcome" statement={cs.outcome?.statement} body={cs.outcome?.body} />
          </Container>
        </Section>
      )}

      {next && <NextProject project={next} />}
    </article>
  );
}
