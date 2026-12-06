import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GalleryClient } from "@/blocks/GalleryGrid/GalleryClient";
import { statusStyles } from "@/components/lab/lab-card";
import { PlayFrame } from "@/components/lab/play-frame";
import { MediaView } from "@/components/media/media-view";
import { FadeIn } from "@/components/motion/fade-in";
import { MediaReveal } from "@/components/motion/media-reveal";
import { RevealText } from "@/components/motion/reveal-text";
import { RichText } from "@/components/rich-text";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { getLabItem, getLabSlugs, getSettings } from "@/lib/data";
import { asDoc, asMedia, cx, formatBytes, lines } from "@/lib/utils";
import type { Build, Media } from "@/payload-types";

const platformLabel: Record<string, string> = {
  web: "Web",
  android: "Android",
  ios: "iOS",
  windows: "Windows",
  mac: "macOS",
  linux: "Linux",
};

export async function generateStaticParams() {
  const slugs = await getLabSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/lab/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = await getLabItem(slug);
  if (!item) return {};
  const cover = asMedia(item.cover);
  return {
    title: `${item.title} — Lab`,
    description: item.summary,
    openGraph: cover?.url ? { images: [cover.url] } : undefined,
  };
}

function List({ title, items, tone }: { title: string; items: string[]; tone?: "warn" }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="font-mono text-[11px] uppercase text-[var(--muted-fg)]">{title}</p>
      <ul className="mt-4 space-y-3">
        {items.map((t) => (
          <li key={t} className="flex gap-3">
            <span className={cx("mt-[0.55em] size-1.5 shrink-0 rounded-full", tone === "warn" ? "bg-amber-400" : "bg-accent")} />
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function LabItemPage({ params }: PageProps<"/lab/[slug]">) {
  const { slug } = await params;
  const [item, settings] = await Promise.all([getLabItem(slug), getSettings()]);
  if (!item) notFound();

  const cover = asMedia(item.cover);
  const loop = asMedia(item.coverVideo);
  const shots = (item.screenshots ?? []).map((m) => asMedia(m)).filter((m): m is Media => Boolean(m?.url));
  const downloads = (item.downloads ?? [])
    .map((d) => {
      const file = asDoc<Build>(d.file);
      return { ...d, href: file?.url || d.url || "", size: formatBytes(file?.filesize), isFile: Boolean(file?.url) };
    })
    .filter((d) => d.href);
  const testing = item.testing;
  const feedback =
    testing?.feedbackUrl ||
    `mailto:${settings.email}?subject=${encodeURIComponent(`[Lab] ${item.title}${item.version ? ` v${item.version}` : ""} feedback`)}`;
  const facts = [
    { label: "Type", value: item.kind },
    { label: "Version", value: item.version ? `v${item.version}` : null },
    { label: "Built with", value: item.engine },
    { label: "Platforms", value: (item.platforms ?? []).map((p) => platformLabel[p] ?? p).join(", ") },
    { label: "Updated", value: new Date(item.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) },
  ].filter((f) => f.value);

  return (
    <article>
      <Section settings={{ theme: "light", spacing: "none" }} as="header">
        <Container className="pb-12 pt-36 md:pt-44">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cx("rounded px-2 py-1 font-mono text-[10px] uppercase", statusStyles[item.status], item.status === "prototype" && "!bg-ink !text-paper")}>
              {item.status}
            </span>
            {testing?.open && (
              <span className="flex items-center gap-2 rounded border border-[var(--line)] px-2 py-1 font-mono text-[10px] uppercase">
                <span className="size-1.5 animate-pulse rounded-full bg-accent" /> Open for testing
              </span>
            )}
          </div>
          <RevealText as="h1" immediate className="mt-6 text-title font-medium">
            {item.title}
          </RevealText>
          <div className="mt-8 grid gap-8 md:grid-cols-12">
            <p className="text-h3 text-[var(--muted-fg)] md:col-span-6">{item.summary}</p>
            <FadeIn className="grid grid-cols-2 gap-x-6 gap-y-4 md:col-span-5 md:col-start-8">
              {facts.map((f) => (
                <div key={f.label}>
                  <p className="font-mono text-[11px] uppercase text-[var(--muted-fg)]">{f.label}</p>
                  <p className="mt-1 capitalize">{f.value}</p>
                </div>
              ))}
            </FadeIn>
          </div>
        </Container>
      </Section>

      <Section settings={{ theme: "dark", spacing: "compact" }}>
        <Container>
          {item.web?.playUrl ? (
            <>
              <PlayFrame url={item.web.playUrl} title={item.title} aspect={item.web.aspect} poster={cover} />
              {item.web.controls && (
                <p className="mt-6 font-mono text-xs uppercase">
                  <span className="text-[var(--muted-fg)]">Controls · </span>
                  {item.web.controls}
                </p>
              )}
            </>
          ) : (
            <MediaReveal className="aspect-[16/9] rounded-xl bg-graphite" parallax={10}>
              <MediaView media={loop ?? cover} fallbackTitle={item.title} fallbackSubtitle={item.kind} priority />
            </MediaReveal>
          )}

          {!!downloads.length && (
            <div className="mt-14">
              <Eyebrow>Downloads</Eyebrow>
              <ul className="mt-6 divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {downloads.map((d, i) => (
                  <li key={d.id ?? i}>
                    <a
                      href={d.href}
                      {...(d.isFile ? { download: "" } : { target: "_blank", rel: "noopener noreferrer" })}
                      data-cursor={d.isFile ? "Download" : "Open ↗"}
                      className="group flex items-center justify-between gap-6 py-5"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="text-h3 font-medium transition-colors group-hover:text-accent">
                          {d.label}
                        </span>
                        {d.platform && (
                          <span className="font-mono text-[11px] uppercase text-[var(--muted-fg)]">{platformLabel[d.platform]}</span>
                        )}
                      </span>
                      <span className="flex items-center gap-4 font-mono text-[11px] uppercase text-[var(--muted-fg)]">
                        {d.size}
                        <span className="text-lg text-[var(--fg)] transition-transform group-hover:translate-y-0.5">{d.isFile ? "↓" : "↗"}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </Section>

      {(testing?.open || item.description) && (
        <Section settings={{ theme: "light" }}>
          <Container className="grid gap-14 md:grid-cols-12">
            {item.description && (
              <div className="md:col-span-6">
                <Eyebrow>About this build</Eyebrow>
                <RichText data={item.description} className="mt-6" />
              </div>
            )}
            {testing?.open && (
              <aside className={cx("rounded-xl border border-[var(--line)] bg-[var(--card)] p-6 md:p-8", item.description ? "md:col-span-5 md:col-start-8" : "md:col-span-8")}>
                <p className="text-h3 font-medium">Help test this build</p>
                <div className="mt-8 space-y-8">
                  <List title="What to test" items={lines(testing.whatToTest)} />
                  <List title="Known issues" items={lines(testing.knownIssues)} tone="warn" />
                </div>
                <div className="mt-10 flex flex-wrap gap-2">
                  <RollButton href={feedback} label="Send feedback" />
                  {item.sourceUrl && <RollButton href={item.sourceUrl} label="Source" variant="ghost" />}
                </div>
              </aside>
            )}
          </Container>
        </Section>
      )}

      {!!shots.length && (
        <Section settings={{ theme: "light", spacing: "compact" }}>
          <Container>
            <Eyebrow>Screenshots</Eyebrow>
            <GalleryClient images={shots} />
          </Container>
        </Section>
      )}

      {!!item.changelog?.length && (
        <Section settings={{ theme: "light" }}>
          <Container className="grid gap-8 md:grid-cols-12">
            <Eyebrow className="md:col-span-3">Changelog</Eyebrow>
            <FadeIn as="ol" className="md:col-span-9">
              {item.changelog.map((c, i) => (
                <li key={c.id ?? i} className="grid gap-3 border-t border-[var(--line)] py-6 md:grid-cols-9">
                  <div className="md:col-span-2">
                    <p className="font-mono text-sm">v{c.version}</p>
                    {c.date && (
                      <p className="font-mono text-[11px] uppercase text-[var(--muted-fg)]">
                        {new Date(c.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    )}
                  </div>
                  {c.notes && <p className="whitespace-pre-line text-[var(--muted-fg)] md:col-span-7">{c.notes}</p>}
                </li>
              ))}
            </FadeIn>
          </Container>
        </Section>
      )}
    </article>
  );
}
