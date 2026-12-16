import { FadeIn } from "@/components/motion/fade-in";
import { RevealText } from "@/components/motion/reveal-text";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import type { Download } from "@/content/types";
import { formatBytes } from "@/lib/utils";

/** The install section at the end of a case study. Header buttons link here with #download. */
export function DownloadPanel({ title, download: d }: { title: string; download: Download }) {
  const facts = [
    { label: "Version", value: d.version },
    { label: "Size", value: formatBytes(d.size) },
    { label: "Requires", value: d.requirements },
    { label: "File", value: d.filename },
  ].filter((f) => f.value);

  return (
    <Section settings={{ theme: "dark", anchor: "download" }}>
      <Container className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-6">
          <Eyebrow>Install</Eyebrow>
          <RevealText as="h2" className="mt-5 text-h1 font-medium">
            {`Try ${title} on Android`}
          </RevealText>
          <p className="mt-6 max-w-md text-lead text-[var(--muted-fg)]">
            Not on the Play Store yet, so you install it straight from here.{d.note ? ` ${d.note}` : ""}
          </p>
          <div className="mt-10 flex flex-wrap gap-2">
            <RollButton href={d.url} label="Download APK" size="lg" download cursor="Download" />
            <RollButton href="/apps#install" label="How to install" variant="ghost" size="lg" />
          </div>
        </div>
        <FadeIn className="grid content-end gap-x-6 gap-y-6 sm:grid-cols-2 md:col-span-5 md:col-start-8">
          {facts.map((f) => (
            <div key={f.label} className="border-t border-[var(--line)] pt-4">
              <p className="font-mono text-[11px] uppercase text-[var(--muted-fg)]">{f.label}</p>
              <p className="mt-2 break-words">{f.value}</p>
            </div>
          ))}
          {d.sha256 && (
            <div className="border-t border-[var(--line)] pt-4 sm:col-span-2">
              <p className="font-mono text-[11px] uppercase text-[var(--muted-fg)]">SHA-256</p>
              <p className="mt-2 break-all font-mono text-[11px] text-[var(--muted-fg)]">{d.sha256}</p>
            </div>
          )}
        </FadeIn>
      </Container>
    </Section>
  );
}
