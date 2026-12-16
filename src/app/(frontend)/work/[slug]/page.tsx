import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MdSection } from "@/blocks/MdSection/Component";
import { DownloadPanel } from "@/components/apps/download-panel";
import { StatusTag } from "@/components/apps/status-tag";
import { NextProject } from "@/components/case/next-project";
import { MediaView } from "@/components/media/media-view";
import { FadeIn } from "@/components/motion/fade-in";
import { MediaReveal } from "@/components/motion/media-reveal";
import { RevealText } from "@/components/motion/reveal-text";
import { RichText } from "@/components/rich-text";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { getCaseStudies, getProject } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCaseStudies().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return pageMetadata({ title: project.title, description: project.summary, path: `/work/${project.slug}`, type: "article" });
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const project = getProject((await params).slug);
  if (!project?.caseStudy?.enabled) notFound();

  const cover = project.coverVideo ?? project.cover;
  const cases = getCaseStudies();
  const next = cases.length > 1 ? cases[(cases.findIndex((p) => p.slug === project.slug) + 1) % cases.length] : null;

  const meta = [
    { label: "Client", value: project.client || "Personal" },
    { label: "Role", value: project.role },
    { label: "Year", value: project.year },
    { label: "Built with", value: project.tags?.slice(0, 3).join(", ") },
  ].filter((m) => m.value);

  return (
    <article>
      <Section settings={{ theme: "light", spacing: "none" }} as="header">
        <Container className="pb-10 pt-36 md:pt-48">
          <div className="flex flex-wrap items-center gap-3">
            <Eyebrow>Case study</Eyebrow>
            <StatusTag status={project.status} className="text-[var(--muted-fg)]" />
          </div>
          <RevealText as="h1" immediate className="mt-5 text-title font-medium">
            {project.title}
          </RevealText>
          {project.subtitle && (
            <RevealText as="p" immediate delay={0.2} className="mt-5 max-w-2xl text-h3 text-[var(--muted-fg)]">
              {project.subtitle}
            </RevealText>
          )}
          <FadeIn className="mt-14 grid grid-cols-2 gap-6 border-t border-[var(--line)] pt-6 md:grid-cols-12">
            {meta.map((m) => (
              <div key={m.label} className="md:col-span-2">
                <p className="font-mono text-[11px] uppercase text-[var(--muted-fg)]">{m.label}</p>
                <p className="mt-2">{m.value}</p>
              </div>
            ))}
            <div className="col-span-2 flex flex-wrap gap-2 md:col-span-4 md:justify-end">
              {project.download && <RollButton href="#download" label="Download APK" />}
              {project.liveUrl && <RollButton href={project.liveUrl} label="Visit live site" variant={project.download ? "ghost" : "solid"} />}
              {project.sourceUrl && <RollButton href={project.sourceUrl} label="Source" variant="ghost" />}
            </div>
          </FadeIn>
        </Container>
        <Container>
          <MediaReveal className="aspect-[16/10] rounded-xl bg-graphite" parallax={0}>
            <MediaView media={cover} fallbackTitle={project.title} fallbackSubtitle={project.subtitle} priority />
          </MediaReveal>
        </Container>
      </Section>

      {(project.caseStudy.content ?? []).map((section, i) => (
        <MdSection key={section.id ?? i} block={section} />
      ))}

      {!!project.credits?.length && (
        <Section settings={{ theme: "light", spacing: "compact" }}>
          <Container>
            <div className="grid gap-8 border-t border-[var(--line)] pt-8 md:grid-cols-12">
              <Eyebrow className="md:col-span-3">Credits</Eyebrow>
              <RichText data={project.credits} className="md:col-span-9 md:col-start-4 [&_p]:!mt-1 text-sm" />
            </div>
          </Container>
        </Section>
      )}

      {project.download && <DownloadPanel title={project.title} download={project.download} />}

      {next && <NextProject project={next} />}
    </article>
  );
}
