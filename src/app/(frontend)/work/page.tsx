import { FadeIn } from "@/components/motion/fade-in";
import { PageTitle } from "@/components/ui/page-title";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { ProjectCard } from "@/components/work/project-card";
import { WorkIndex } from "@/components/work/work-index";
import { getProjects } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Work",
  description: `Selected projects: ${getProjects()
    .map((p) => p.title)
    .join(", ")}. Web products, Android apps and games, designed and built end to end.`,
  path: "/work",
});

/** A full-width lead, then two up, every cover at its own 16:10; the archive list after. */
const span = (i: number) => (i === 0 ? "md:col-span-12" : "md:col-span-6");

export default function WorkPage() {
  const projects = getProjects();
  const featured = projects.filter((p) => p.featured);
  const grid = featured.length ? featured : projects.slice(0, 5);

  return (
    <>
      <PageTitle
        title="Work"
        intro="Apps, games and web products: designed, engineered and shipped end to end. The work first, then the list."
        settings={{ theme: "light" }}
      />
      <Section settings={{ theme: "light", spacing: "none" }} className="pb-24 md:pb-36">
        <Container>
          <FadeIn className="grid gap-x-5 gap-y-14 md:grid-cols-12 md:gap-y-20">
            {grid.map((p, i) => (
              <ProjectCard
                key={p.slug}
                project={p}
                index={i}
                total={grid.length}
                priority={i < 2}
                variant="below"
                sizes={i === 0 ? "(min-width: 1680px) 1600px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                className={span(i)}
              />
            ))}
          </FadeIn>
        </Container>
      </Section>
      <Section settings={{ theme: "light", spacing: "compact" }}>
        <Container>
          <div className="mb-8 flex items-end justify-between">
            <Eyebrow>Archive</Eyebrow>
            <span className="font-mono text-[11px] uppercase text-[var(--muted-fg)]">{projects.length} projects</span>
          </div>
          <WorkIndex projects={projects} />
        </Container>
      </Section>
    </>
  );
}
