import { RollButton } from "@/components/ui/roll-button";
import { Container, Section } from "@/components/ui/section";

export default function NotFound() {
  return (
    <Section settings={{ theme: "dark", spacing: "none" }}>
      <Container className="flex min-h-svh flex-col justify-end pb-16 pt-40">
        <p className="font-mono text-xs uppercase text-[var(--muted-fg)]">( Error 404 )</p>
        <h1 className="mt-4 text-display font-medium">
          Lost<span className="text-accent">.</span>
        </h1>
        <p className="mt-6 max-w-md text-[var(--muted-fg)]">This page moved, was never published, or is still a draft.</p>
        <div className="mt-8 flex gap-2">
          <RollButton href="/" label="Back home" />
          <RollButton href="/work" label="See the work" variant="ghost" />
        </div>
      </Container>
    </Section>
  );
}
