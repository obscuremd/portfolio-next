import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Cursor } from "@/components/layout/cursor";
import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { Preloader, preloaderScript } from "@/components/layout/preloader";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { TransitionProvider } from "@/components/providers/transition";
import { CvDrawer } from "@/components/resume/cv-drawer";
import { ResumePrint } from "@/components/resume/resume-print";
import { getSettings } from "@/lib/data";
import { defaultTitle } from "@/lib/metadata";
import { getResume } from "@/lib/resume";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const s = getSettings();
const description = s.metaDescription ?? s.intro ?? undefined;

/*
  Defaults for every page. Each page sets its own title, description and URL
  through pageMetadata() in src/lib/metadata.ts, and its share image comes
  from the opengraph-image.tsx next to it. Images are never set here, because
  an explicit image would override those files.
*/
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: defaultTitle, template: `%s — ${s.shortName}` },
  description,
  applicationName: s.shortName,
  authors: [{ name: s.name, url: siteUrl() }],
  creator: s.name,
  openGraph: { type: "website", siteName: s.name, locale: "en_GB", title: defaultTitle, description },
  twitter: { card: "summary_large_image", title: defaultTitle, description },
};

export default function FrontendLayout({ children }: LayoutProps<"/">) {
  const resume = getResume();
  const nav = (s.nav ?? []).map(({ label, href }) => ({ label, href }));
  const socials = (s.socials ?? []).map(({ label, url }) => ({ label, href: url }));
  const resources = [
    { label: "Install the apps", href: "/apps" },
    ...(s.resumeUrl ? [{ label: "Résumé", href: s.resumeUrl }] : []),
    ...(s.scheduleCallUrl ? [{ label: "Book a call", href: s.scheduleCallUrl }] : []),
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
              media={s.footerMedia}
              note={s.footerNote}
              timezone={s.timezone}
              location={s.location}
            />
            <CvDrawer r={resume} />
            <Cursor />
          </TransitionProvider>
        </SmoothScroll>
        <ResumePrint r={resume} />
      </body>
    </html>
  );
}
