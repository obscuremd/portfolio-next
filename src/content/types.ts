/**
 * Types for the site's content. Everything the pages show is plain data in
 * src/content/*.ts, typed here. To change the site, edit those files.
 */

/** An image or video in /public, or a full URL. */
export type Media = {
  url: string;
  alt: string;
  width?: number | null;
  height?: number | null;
  mimeType?: string | null;
  filename?: string | null;
  /** Focal point in percent, for crops. */
  focalX?: number | null;
  focalY?: number | null;
  caption?: string | null;
};

/** Plain text. A string or a list of paragraphs; blank lines also split paragraphs. */
export type RichTextValue = string | string[];

export type SectionSettings = {
  theme?: "light" | "dark" | null;
  spacing?: "default" | "compact" | "none" | null;
  /** Optional id, for #links. */
  anchor?: string | null;
};

type Link = { label?: string | null; href?: string | null };
type BlockBase = { id?: string | null; section?: SectionSettings };

// ---------------------------------------------------------------- page blocks

export type HeroBlock = BlockBase & {
  blockType: "hero";
  eyebrow?: string | null;
  /** Each line break becomes its own animated line. */
  headline: string;
  intro?: string | null;
  primaryCta?: Link;
  secondaryCta?: Link;
  visual?: { kind?: "procedural" | "model" | "image" | "video" | "none" | null; media?: Media | null };
  footnoteLeft?: string | null;
  showClock?: boolean | null;
};

export type LogoMarqueeBlock = BlockBase & {
  blockType: "logoMarquee";
  eyebrow?: string | null;
  items?: { label: string; href?: string | null; logo?: Media | null; id?: string | null }[] | null;
  /** Seconds per full loop at rest. */
  speed?: number | null;
};

export type FeaturedWorkBlock = BlockBase & {
  blockType: "featuredWork";
  eyebrow?: string | null;
  heading?: string | null;
  cta?: Link;
  /** Slugs, in order. Leave empty to use every project marked featured. */
  projects?: string[] | null;
};

export type ServicesBlock = BlockBase & {
  blockType: "services";
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items?:
    | {
        title: string;
        /** The tools, as one line: "React · Next.js · Angular". */
        tool?: string | null;
        body?: string | null;
        /** What you get, a few words each. */
        deliverables?: string[] | null;
        /** Slug of the project that shows this work: its cover fills the preview and the row links to its case study. */
        project?: string | null;
        /** Overrides the link to the project's case study. */
        href?: string | null;
        id?: string | null;
      }[]
    | null;
};

export type AboutBentoBlock = BlockBase & {
  blockType: "aboutBento";
  eyebrow?: string | null;
  stats?: { value: string; label: string; id?: string | null }[] | null;
  currentlyLabel?: string | null;
  currentlyText?: string | null;
  currentlyMedia?: Media | null;
  portrait?: Media | null;
  bioHeading?: string | null;
  /** Leave empty to use the bio from settings. */
  bio?: string | null;
  cta?: Link;
  showStudies?: boolean | null;
  showToolbox?: boolean | null;
};

export type ImpactRailBlock = BlockBase & {
  blockType: "impactRail";
  eyebrow?: string | null;
  heading?: string | null;
  footnote?: string | null;
  items?:
    | {
        kind?: "metric" | "quote" | null;
        value?: string | null;
        label?: string | null;
        quote?: string | null;
        source?: string | null;
        sourceDetail?: string | null;
        avatar?: Media | null;
        id?: string | null;
      }[]
    | null;
};

export type ExperienceTableBlock = BlockBase & {
  blockType: "experienceTable";
  eyebrow?: string | null;
  heading?: string | null;
  footnote?: string | null;
  /** Append the studies from settings as muted rows. */
  includeStudies?: boolean | null;
};

/** Every project with a download, as rows with an install button. */
export type AppDownloadsBlock = BlockBase & {
  blockType: "appDownloads";
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  cta?: Link;
};

export type BigCtaBlock = BlockBase & {
  blockType: "bigCta";
  eyebrow?: string | null;
  /** Giant type. A line break splits it in two. */
  headline: string;
  body?: string | null;
  primaryCta?: Link;
  secondaryCta?: Link;
};

// ---------------------------------------------------------------- case-study sections

export type MdTextBlock = { blockType: "mdText"; richText?: RichTextValue | null; id?: string | null };
/** One large line. */
export type MdStatementBlock = { blockType: "mdStatement"; text: string; id?: string | null };
export type MdFeaturesBlock = {
  blockType: "mdFeatures";
  items?: { title: string; body?: string | null; id?: string | null }[] | null;
  id?: string | null;
};
export type MdButtonBlock = {
  blockType: "mdButton";
  label: string;
  href: string;
  style?: "solid" | "outline" | "text" | null;
  newTab?: boolean | null;
  id?: string | null;
};
export type MdImageBlock = {
  blockType: "mdImage";
  images?: Media[] | null;
  /** A name for the slot (used as a React key). */
  key: string;
  layout?: "single" | "full" | "row" | "grid" | "carousel" | "scroll" | null;
  aspect?: "auto" | "16/9" | "16/10" | "21/9" | "4/3" | "1/1" | "4/5" | "3/4" | "9/16" | null;
  /** How many frames the layout shows; placeholders fill the gap. */
  count?: number | null;
  caption?: string | null;
  id?: string | null;
};
export type MdMarqueeBlock = { blockType: "mdMarquee"; items?: string[] | null; id?: string | null };

/** A case-study section: a ( LABEL ) heading and a run of text, cards, buttons and images. */
export type MdSectionBlock = BlockBase & {
  blockType: "mdSection";
  heading?: string | null;
  body?: (MdTextBlock | MdStatementBlock | MdFeaturesBlock | MdButtonBlock | MdImageBlock | MdMarqueeBlock)[] | null;
};

export type Block =
  | HeroBlock
  | LogoMarqueeBlock
  | FeaturedWorkBlock
  | ServicesBlock
  | AboutBentoBlock
  | AppDownloadsBlock
  | ImpactRailBlock
  | ExperienceTableBlock
  | MdSectionBlock
  | BigCtaBlock;

export type Page = { title: string; slug: string; layout: Block[]; meta?: { title?: string; description?: string; image?: Media } };

// ---------------------------------------------------------------- documents

/** A file people can download, such as an APK. */
export type Download = {
  /** Where the file is served from. */
  url: string;
  /** File name shown to people, e.g. ArtWand-1.0-arm64.apk */
  filename: string;
  /** Size in bytes. */
  size: number;
  version?: string | null;
  platform: "android" | "ios" | "windows" | "mac" | "linux";
  /** e.g. Android 10 or later · 64-bit (arm64) */
  requirements?: string | null;
  /** Shown under the button, e.g. "Debug build, for testing". */
  note?: string | null;
  sha256?: string | null;
};

export type Project = {
  /** Used in the URL: /work/<slug>. */
  slug: string;
  title: string;
  /** e.g. A painting app for Android tablets */
  subtitle?: string | null;
  summary: string;
  featured?: boolean | null;
  /** Where work in progress is at, shown on the card and case study. */
  status?: "live" | "beta" | "in-progress" | null;
  kind?: "web" | "app" | "game" | null;
  cover?: Media | null;
  /** Optional loop that replaces the cover. */
  coverVideo?: Media | null;
  tags?: string[] | null;
  client?: string | null;
  role?: string | null;
  year?: string | null;
  timeframe?: string | null;
  liveUrl?: string | null;
  sourceUrl?: string | null;
  download?: Download | null;
  caseStudy?: { enabled?: boolean | null; content?: MdSectionBlock[] | null };
  /** Credits shown at the end of the case study, e.g. what the app is built on. */
  credits?: string[] | null;
};

export type Experience = {
  company: string;
  role: string;
  period: string;
  location?: string | null;
  /** What you worked in there, e.g. ["React", "C#"]. Shown with the job on the site and the résumé. */
  stack?: string[];
  highlights?: { text: string; id?: string | null }[] | null;
  /** How many highlights the printed résumé shows for this job. Defaults to resume.highlightsPerJob. */
  printHighlights?: number;
  id?: string | null;
};

export type Settings = {
  name: string;
  shortName: string;
  firstName?: string | null;
  role?: string | null;
  title?: string | null;
  intro?: string | null;
  bio?: string | null;
  portrait?: Media | null;
  metaDescription?: string | null;
  email: string;
  /** The live site's address, e.g. https://example.com. Used for absolute links in share previews. */
  siteUrl: string;
  scheduleCallUrl?: string | null;
  location?: string | null;
  /** IANA name, drives the live clock. */
  timezone?: string | null;
  availability?: string | null;
  languages?: string[] | null;
  /** Where "Résumé" links go: the printable page at /resume, or a PDF in /public. */
  resumeUrl?: string | null;
  socials?: { label: string; url: string; id?: string | null }[] | null;
  nav?: { label: string; href: string; id?: string | null }[] | null;
  navCtaLabel?: string | null;
  preloader?: boolean | null;
  studies?: { school: string; detail?: string | null; id?: string | null }[] | null;
  skills?: { title: string; tool?: string | null; body?: string | null; id?: string | null }[] | null;
  toolbox?: string[] | null;
  footerMedia?: Media | null;
  footerNote?: string | null;
};

/** What the printed résumé adds on top of settings, experience and projects. */
export type Resume = {
  /** One line under your name. */
  headline: string;
  /** A short paragraph: who you are and what you do. */
  summary: string;
  /** How many highlights to print for each job, to keep it to one page. A job's printHighlights overrides it. */
  highlightsPerJob: number;
};

/** Kept so older imports read naturally. */
export type Setting = Settings;
