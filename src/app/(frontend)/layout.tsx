import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { draftMode } from "next/headers";
import { Cursor } from "@/components/layout/cursor";
import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { Preloader, preloaderScript } from "@/components/layout/preloader";
import { DraftBanner, LivePreviewListener } from "@/components/live-preview";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { TransitionProvider } from "@/components/providers/transition";
import { getSettings } from "@/lib/data";
import { asDoc, asMedia } from "@/lib/utils";
import type { Build } from "@/payload-types";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const og = asMedia(s.ogImage) ?? asMedia(s.portrait);
  const base = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3100";
  return {
    metadataBase: new URL(base),
    title: { default: `${s.shortName} — ${s.role ?? s.title ?? "Portfolio"}`, template: `%s — ${s.shortName}` },
    description: s.metaDescription ?? s.intro ?? undefined,
    openGraph: og?.url ? { images: [{ url: og.url, width: og.width ?? undefined, height: og.height ?? undefined }] } : undefined,
  };
}

export default async function FrontendLayout({ children }: LayoutProps<"/">) {
  const [s, draft] = await Promise.all([getSettings(), draftMode()]);
  const nav = (s.nav ?? []).map(({ label, href }) => ({ label, href }));
  const socials = (s.socials ?? []).map(({ label, url }) => ({ label, href: url }));
  const resume = asDoc<Build>(s.resume);
  const resources = [
    ...(resume?.url ? [{ label: "Résumé", href: resume.url }] : []),
    ...(s.scheduleCallUrl ? [{ label: "Book a call", href: s.scheduleCallUrl }] : []),
    { label: "Play-test builds", href: "/lab" },
  ];

  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preloaderScript }} />
      </head>
      <body>
        <SmoothScroll>
          <TransitionProvider>
            <Preloader name={s.name} role={s.role} enabled={s.preloader ?? true} />
            <Nav
              name={s.shortName}
              items={nav}
              ctaLabel={s.navCtaLabel || "Let's talk"}
              ctaHref={s.scheduleCallUrl || `mailto:${s.email}`}
              timezone={s.timezone}
              location={s.location}
            />
            <main>{children}</main>
            <Footer
              name={s.name}
              wordmark={s.shortName}
              email={s.email}
              nav={[{ label: "Home", href: "/" }, ...nav]}
              socials={socials}
              resources={resources}
              media={asMedia(s.footerMedia)}
              note={s.footerNote}
              timezone={s.timezone}
              location={s.location}
            />
            <Cursor />
            {draft.isEnabled && (
              <>
                <LivePreviewListener />
                <DraftBanner />
              </>
            )}
          </TransitionProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
