import { resume } from "@/content/site";
import { getExperience, getProjects, getSettings } from "@/lib/data";
import { prettyUrl, publicSiteUrl } from "@/lib/site-url";

export type ResumeLink = { label: string; href: string; text: string };

/** Where the downloadable PDF is served (built by app/(frontend)/resume.pdf/route.ts). */
export const RESUME_PDF_PATH = "/resume.pdf";

/** "Erhenede Mudiaga Daniel" -> "Erhenede-Mudiaga-Daniel-Resume.pdf" */
export const resumeFileName = (name: string) => `${name.trim().split(/\s+/).join("-")}-Resume.pdf`;

/** Everything the printed résumé shows, as plain data so client components can take it as a prop. */
export type ResumeData = {
  name: string;
  shortName: string;
  initials: string;
  role: string;
  headline: string;
  summary: string;
  location: string;
  availability: string;
  email: string;
  links: ResumeLink[];
  experience: { company: string; role: string; period: string; stack: string[]; highlights: string[] }[];
  /** `text` is the link as printed: the live site if there is one, else the case study's path. */
  work: { title: string; blurb: string; href: string; text: string }[];
  skills: { title: string; tool: string }[];
  education: { school: string; detail: string }[];
  url: string;
  /** The PDF to download, and the name it saves as. */
  pdf: { href: string; fileName: string };
};

export function getResume(): ResumeData {
  const s = getSettings();
  const site = publicSiteUrl();
  const social = (label: string) => s.socials?.find((x) => x.label === label)?.url;

  const links: ResumeLink[] = [
    { label: "Portfolio", href: site, text: prettyUrl(site) },
    ...(["GitHub", "LinkedIn"] as const).flatMap((label) => {
      const href = social(label);
      return href ? [{ label, href, text: prettyUrl(href) }] : [];
    }),
  ];

  return {
    name: s.name,
    shortName: s.shortName,
    initials: s.shortName
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2),
    role: s.role ?? "",
    headline: resume.headline,
    summary: resume.summary,
    location: s.location ?? "",
    availability: s.availability ?? "",
    email: s.email,
    links,
    experience: getExperience().map((e) => ({
      company: e.company,
      role: e.role,
      period: e.period,
      stack: e.stack ?? [],
      highlights: (e.highlights ?? []).slice(0, e.printHighlights ?? resume.highlightsPerJob).map((h) => h.text),
    })),
    work: getProjects({ featured: true }).map((p) => {
      const href = p.liveUrl || `${site}/work/${p.slug}`;
      const blurb = [p.subtitle, p.status === "in-progress" ? "In development" : null].filter(Boolean).join(" · ");
      return { title: p.title, blurb, href, text: p.liveUrl ? prettyUrl(p.liveUrl) : `/work/${p.slug}` };
    }),
    skills: (s.skills ?? []).map((k) => ({ title: k.title, tool: k.tool ?? "" })),
    education: (s.studies ?? []).map((st) => ({ school: st.school, detail: st.detail ?? "" })),
    url: `${prettyUrl(site)}/resume`,
    pdf: { href: RESUME_PDF_PATH, fileName: resumeFileName(s.name) },
  };
}
