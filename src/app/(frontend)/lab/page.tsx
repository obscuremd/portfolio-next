import type { Metadata } from "next";
import { LabBrowser } from "@/components/lab/lab-browser";
import { FadeIn } from "@/components/motion/fade-in";
import { RollButton } from "@/components/ui/roll-button";
import { PageTitle } from "@/components/ui/page-title";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { getLabItems, getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Lab",
  description: "Games, apps and experiments in progress, open for play-testing.",
};

const steps = [
  { title: "Pick a build", body: "Everything here is a work in progress. The badge tells you how far along it is." },
  { title: "Play or install", body: "Web builds run right in the page. Others have downloads for your platform." },
  { title: "Tell me what broke", body: "Each build lists what to test and has a feedback link. Bugs are gifts." },
];

export default async function LabPage() {
  const [items, settings] = await Promise.all([getLabItems(), getSettings()]);

  return (
    <>
      <PageTitle
        title="Lab"
        eyebrow="Play-testing"
        intro="Games, apps and experiments I'm building. Try them early, break them, and tell me about it."
        settings={{ theme: "light" }}
      />
      <Section settings={{ theme: "light", spacing: "none" }} className="pb-24 md:pb-36">
        <Container>
          {items.length ? (
            <LabBrowser items={items} />
          ) : (
            <div className="grid place-items-center rounded-xl border border-dashed border-[var(--line)] px-6 py-24 text-center">
              <p className="text-h2 font-medium">The first builds are on their way.</p>
              <p className="mt-3 max-w-md text-[var(--muted-fg)]">
                Want an early invite when something lands here? Drop me a line.
              </p>
              <div className="mt-8">
                <RollButton href={`mailto:${settings.email}?subject=Lab%20early%20access`} label="Get early access" />
              </div>
            </div>
          )}
        </Container>
      </Section>
      <Section settings={{ theme: "dark", spacing: "compact" }}>
        <Container>
          <Eyebrow>How testing works</Eyebrow>
          <FadeIn className="mt-10 grid gap-10 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="border-t border-[var(--line)] pt-6">
                <span className="font-mono text-[11px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3 text-h3 font-medium">{s.title}</p>
                <p className="mt-2 text-[var(--muted-fg)]">{s.body}</p>
              </div>
            ))}
          </FadeIn>
        </Container>
      </Section>
    </>
  );
}
