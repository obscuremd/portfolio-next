import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MdSection } from "@/blocks/MdSection/Component";
import { NextProject } from "@/components/case/next-project";
import { MediaView } from "@/components/media/media-view";
import { FadeIn } from "@/components/motion/fade-in";
import { MediaReveal } from "@/components/motion/media-reveal";
import { RevealText } from "@/components/motion/reveal-text";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { getProject, getProjectSlugs, getProjects } from "@/lib/data";
import { asMedia } from "@/lib/utils";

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

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProject(slug), getProjects()]);
  if (!project?.caseStudy?.enabled) notFound();

  const cs = project.caseStudy;
  const cover = asMedia(project.coverVideo) ?? asMedia(project.cover);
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

      {(cs.content ?? []).map((section, i) => (
        <MdSection key={section.id ?? i} block={section} />
      ))}

      {next && <NextProject project={next} />}
    </article>
  );
}
