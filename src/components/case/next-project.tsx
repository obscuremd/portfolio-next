import { MediaView } from "@/components/media/media-view";
import { MediaReveal } from "@/components/motion/media-reveal";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { SmartLink } from "@/components/ui/smart-link";
import { asMedia } from "@/lib/utils";
import type { Project } from "@/payload-types";

/** The whole block is one link to the next case study. */
export function NextProject({ project }: { project: Project }) {
  return (
    <Section settings={{ theme: "dark" }}>
      <Container>
        <SmartLink href={`/work/${project.slug}`} data-cursor="Next case" className="group block">
          <div className="flex items-end justify-between gap-6">
            <div>
              <Eyebrow>Next project</Eyebrow>
              <p className="mt-4 text-title font-medium transition-transform duration-700 group-hover:translate-x-3">
                {project.title}
              </p>
            </div>
            <span aria-hidden className="pb-1 text-h2 transition-transform duration-700 group-hover:translate-x-2">
              →
            </span>
          </div>
          <MediaReveal className="mt-10 aspect-[21/9] rounded-xl bg-graphite" parallax={14}>
            <MediaView
              media={asMedia(project.coverVideo) ?? asMedia(project.cover)}
              fallbackTitle={project.title}
              fallbackSubtitle={project.subtitle}
            />
          </MediaReveal>
        </SmartLink>
      </Container>
    </Section>
  );
}
