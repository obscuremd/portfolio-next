import type { Metadata } from "next";
import { FadeIn } from "@/components/motion/fade-in";
import { PageTitle } from "@/components/ui/page-title";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { ProjectCard } from "@/components/work/project-card";
import { WorkIndex } from "@/components/work/work-index";
import { getProjects } from "@/lib/data";
import { cx } from "@/lib/utils";

export const metadata: Metadata = { title: "Work" };

/** Big covers in an alternating 7/5 then 5/7 rhythm, then the full archive as a list. */
const spans = ["md:col-span-7", "md:col-span-5", "md:col-span-5", "md:col-span-7"];
const ratios = ["aspect-[4/3]", "aspect-[4/5] md:aspect-auto", "aspect-[4/5] md:aspect-auto", "aspect-[4/3]"];

export default async function WorkPage() {
  const projects = await getProjects();
  const featured = projects.filter((p) => p.featured);
  const grid = featured.length ? featured : projects.slice(0, 4);

  return (
    <>
      <PageTitle
        title="Work"
        intro="Products, platforms and experiments: designed, engineered and shipped end to end. A selection first, then everything."
        settings={{ theme: "light" }}
      />
      <Section settings={{ theme: "light", spacing: "none" }} className="pb-24 md:pb-36">
        <Container>
          <FadeIn className="grid gap-4 md:grid-cols-12 md:gap-5">
            {grid.map((p, i) => (
              <ProjectCard
                key={p.id}
                project={p}
                index={i}
                total={grid.length}
                priority={i < 2}
                className={cx(spans[i % 4], ratios[i % 4])}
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
