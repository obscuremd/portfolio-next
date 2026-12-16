import { AppRow } from "@/components/apps/app-row";
import { InstallSteps } from "@/components/apps/install-steps";
import { FadeIn } from "@/components/motion/fade-in";
import { PageTitle } from "@/components/ui/page-title";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { getDownloads, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Apps",
  description: "Android builds of Erhenede Daniel's apps and games, ready to install.",
  path: "/apps",
});

export default function AppsPage() {
  const apps = getDownloads();
  const { email } = getSettings();
  const feedback = `mailto:${email}?subject=${encodeURIComponent("App feedback")}`;

  return (
    <>
      <PageTitle
        title="Apps"
        intro="Android builds of my apps and games. None are on the Play Store yet, so you install them straight from here."
        settings={{ theme: "light" }}
      />
      <Section settings={{ theme: "light", spacing: "none" }} className="pb-24 md:pb-36">
        <Container>
          <FadeIn as="ul" className="border-b border-[var(--line)]">
            {apps.map((p) => (
              <AppRow key={p.slug} project={p} download={p.download} detailed />
            ))}
          </FadeIn>
        </Container>
      </Section>

      <Section settings={{ theme: "dark", anchor: "install" }}>
        <Container>
          <div className="mb-14 grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <Eyebrow>How to install</Eyebrow>
              <h2 className="mt-4 text-h2 font-medium">Four taps, once.</h2>
            </div>
            <p className="text-[var(--muted-fg)] md:col-span-4 md:col-start-9">
              Installing an app from outside the Play Store is called sideloading. Android lets you do it after one prompt; the steps
              below take about a minute.
            </p>
          </div>
          <InstallSteps />
        </Container>
      </Section>

      <Section settings={{ theme: "light" }}>
        <Container className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Eyebrow>Check a download</Eyebrow>
            <p className="mt-5 text-[var(--muted-fg)]">
              Each file&apos;s SHA-256 checksum, so you can confirm it arrived intact. On a computer, run{" "}
              <code className="font-mono text-[0.9em] text-[var(--fg)]">shasum -a 256 &lt;file&gt;</code> and compare.
            </p>
            <div className="mt-8">
              <RollButton href={feedback} label="Send feedback" variant="ghost" />
            </div>
          </div>
          <ul className="space-y-6 md:col-span-6 md:col-start-7">
            {apps.map((p) =>
              p.download.sha256 ? (
                <li key={p.slug} className="border-t border-[var(--line)] pt-4">
                  <p className="font-mono text-[11px] uppercase">{p.download.filename}</p>
                  <p className="mt-2 break-all font-mono text-[11px] text-[var(--muted-fg)]">{p.download.sha256}</p>
                </li>
              ) : null,
            )}
          </ul>
        </Container>
      </Section>
    </>
  );
}
