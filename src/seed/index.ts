/**
 * Seeds the CMS with the content of the current portfolio
 * (obs-portfolio-md.netlify.app) laid out in the new section structure.
 *
 *   npm run seed                 # only runs on an empty database
 *   SEED_FORCE=1 npm run seed    # wipes pages, projects, experience, lab and settings first
 *
 * Users, media and builds are never touched.
 */
import { getPayload, type RequiredDataFromCollectionSlug } from "payload";
import { importMarkdown } from "../markdown/service";
import { DEFAULT_TEMPLATES } from "../markdown/templates";
import config from "../payload.config";
import { experience, impact, profile, projects, services, skills, stats, studies, toolbox } from "../content/site";

const ctx = { disableRevalidate: true };

type CaseStudy = {
  overview: { statement: string; body: string };
  features: { title: string; body: string }[];
  stack: string[];
  challenge: { statement: string; body: string };
  outcome: { statement: string; body: string };
};

/** Case studies are written the way you'd write them by hand: as markdown, run through the importer. */
const caseStudies: Record<string, CaseStudy> = {
  assetive: {
    overview: {
      statement: "Storage that can recover what you lose.",
      body: "I was tasked with building a secure, scalable cloud storage solution that allows users to store and access files from any device, with AI-powered recovery capabilities. I used Next.js for its performance and server-side rendering, Node.js for backend logic, and MongoDB for data storage. The UI was designed to be intuitive and user-centric using ShadCN UI and UX best practices. The project was successfully delivered to the AI team for integration.",
    },
    features: [
      { title: "Secure Authentication", body: "Integrated Clerk to ensure robust user authentication and data protection." },
      { title: "Scalable Architecture", body: "Designed the database for scalability, allowing seamless migration to more advanced solutions as user and data volume grow." },
      { title: "Optimized Storage", body: "Implemented file compression via third-party cloud services to reduce storage usage without compromising quality." },
      { title: "User-Centric Design", body: "Created an intuitive, accessible UI tailored for a broad user base while maintaining full feature accessibility." },
    ],
    stack: ["Figma", "React & Next.js", "Shadcn UI", "MongoDB", "Vercel"],
    challenge: {
      statement: "Users, files and folders, all changing at once.",
      body: "One of the major problems I encountered was designing a scalable backend and database structure to handle complex relationships between users, files, and folders. Each user could own multiple files, organize them into folders, and perform asynchronous actions like uploads, updates, and deletions across nested routes.",
    },
    outcome: {
      statement: "Fast under load, simple on the surface.",
      body: "I addressed this by creating optimized data models for users, files, and folders, and implementing asynchronous APIs to manage complex operations efficiently. I also optimized the frontend to handle real-time updates, ensuring a seamless and responsive user experience. This project taught me valuable skills in building scalable backends capable of handling multiple asynchronous operations without delays, and in developing a seamless, optimized frontend for high-performance tasks.",
    },
  },
  portfolio: {
    overview: {
      statement: "A portfolio that looks the part and loads fast.",
      body: "I created a personal portfolio to showcase my development projects and skills. The portfolio is designed with a strong focus on aesthetics and usability, using ShadCN UI and Aceternity UI libraries to build a visually stunning and highly responsive interface. The project highlights my ability to craft clean, modular code with React and Next.js, delivering an engaging experience across devices.",
    },
    features: [
      { title: "Modern Design Libraries", body: "Leveraged ShadCN UI and Aceternity UI to build a cohesive and elegant design system." },
      { title: "Responsive Layout", body: "Ensured the portfolio is fully responsive and accessible on all devices and screen sizes." },
      { title: "Clean Component Architecture", body: "Built with React and Next.js for reusable, maintainable components and fast performance." },
      { title: "Easy Deployment", body: "Hosted on Vercel for seamless continuous deployment and quick updates." },
    ],
    stack: ["Figma", "React & Next.js", "ShadCN UI", "Aceternity UI", "Vercel"],
    challenge: {
      statement: "Striking, without being slow.",
      body: "One challenge was balancing visual appeal with performance and responsiveness. I focused on optimizing component structure and styling to ensure smooth navigation and quick load times, while maintaining a striking and cohesive design.",
    },
    outcome: {
      statement: "A clear story of growth.",
      body: "The portfolio successfully showcases my projects and skills with a seamless, engaging user experience. This project enhanced my skills in using modern UI libraries, frontend optimization, and responsive design, pushing me to deliver a product that looks great and performs well across all devices.",
    },
  },
};

function caseStudyMarkdown(slug: string, title: string, liveUrl: string | undefined, cs: CaseStudy) {
  return [
    "---",
    "collection: projects",
    `slug: ${slug}`,
    "caseStudy: true",
    "---",
    "",
    "## Overview",
    "",
    `> ${cs.overview.statement}`,
    "",
    cs.overview.body,
    "",
    ...(liveUrl ? [`#button [Visit live site](${liveUrl}) new-tab`, ""] : []),
    "## What it does",
    "",
    ...cs.features.flatMap((f) => [`### ${f.title}`, f.body, ""]),
    `#image id=screens layout=carousel count=3 aspect=16/10 caption="${title} screens"`,
    "",
    "## The challenge",
    "",
    `> ${cs.challenge.statement}`,
    "",
    cs.challenge.body,
    "",
    "## Built with {theme=dark}",
    "",
    `#marquee items="${cs.stack.join(", ")}"`,
    "",
    "## Outcome",
    "",
    `> ${cs.outcome.statement}`,
    "",
    cs.outcome.body,
    "",
  ].join("\n");
}

const extras: Record<string, Partial<RequiredDataFromCollectionSlug<"projects">>> = {
  assetive: { subtitle: "Smart cloud data storage", role: "Design & Engineering", timeframe: "" },
  portfolio: { subtitle: "Personal portfolio, first edition", role: "Design & Engineering" },
  "euro65-inventory": { subtitle: "Vehicle inventory & sales dashboard", role: "Lead Engineer & PM" },
  pinoy: { subtitle: "Delivery app", role: "Sole developer & UX/UI" },
  bccastings: { subtitle: "Talent portfolio & recruiter job board", role: "Lead Engineer & PM" },
  bcgym: { subtitle: "Modern gym website", role: "Lead Engineer & PM" },
  "rwa-platform": { subtitle: "AI-powered real-world asset platform", role: "Lead Software Engineer" },
};

async function run() {
  const payload = await getPayload({ config });

  const existing = await payload.count({ collection: "pages" });
  if (existing.totalDocs > 0 && process.env.SEED_FORCE !== "1") {
    payload.logger.warn("Database already has pages. Re-run with SEED_FORCE=1 to wipe content and reseed.");
    process.exit(0);
  }

  for (const collection of ["pages", "projects", "experience", "lab"] as const) {
    await payload.delete({ collection, where: { id: { exists: true } }, context: ctx });
  }

  await payload.updateGlobal({
    slug: "settings",
    context: ctx,
    data: {
      name: profile.name,
      shortName: profile.shortName,
      firstName: profile.firstName,
      role: profile.role,
      title: profile.title,
      intro: profile.intro,
      bio: profile.bio,
      metaDescription: profile.metaDescription,
      email: profile.email,
      scheduleCallUrl: "",
      location: profile.location,
      timezone: profile.timezone,
      availability: "Available worldwide",
      languages: [...profile.languages],
      socials: profile.socials.map((s) => ({ label: s.label, url: s.href })),
      nav: [
        { label: "Work", href: "/work" },
        { label: "Lab", href: "/lab" },
        { label: "About", href: "/about" },
      ],
      navCtaLabel: "Let's talk",
      preloader: true,
      studies: studies.map((s) => ({ school: s.school, detail: s.detail })),
      skills: skills.map((s) => ({ title: s.title, tool: s.tool, body: s.body })),
      toolbox: [...toolbox],
      footerNote: "Built with Next.js, Payload, GSAP and Lenis.",
    },
  });

  for (const [i, e] of experience.entries()) {
    await payload.create({
      collection: "experience",
      context: ctx,
      data: {
        company: e.company,
        role: e.role,
        period: e.period,
        order: i,
        highlights: e.highlights.map((text) => ({ text })),
      },
    });
  }

  const projectIds: string[] = [];
  for (const [i, p] of projects.entries()) {
    const doc = await payload.create({
      collection: "projects",
      context: ctx,
      draft: false,
      data: {
        _status: "published",
        title: p.title,
        slug: p.slug,
        summary: p.summary,
        tags: p.tags,
        year: p.year,
        client: p.client ?? "Personal",
        liveUrl: p.liveUrl ?? "",
        featured: p.featured,
        order: i,
        ...extras[p.slug],
        caseStudy: { enabled: false },
      },
    });
    if (p.featured) projectIds.push(doc.id);
  }

  for (const p of projects) {
    const cs = caseStudies[p.slug];
    if (!cs) continue;
    const res = await importMarkdown({
      payload,
      markdown: caseStudyMarkdown(p.slug, p.title, p.liveUrl, cs),
      collection: "projects",
      publish: true,
      overrideAccess: true,
      context: ctx,
    });
    if (res.warnings.length) payload.logger.warn(`${p.slug}.md: ${res.warnings.join(" | ")}`);
  }

  for (const t of DEFAULT_TEMPLATES) {
    const found = await payload.find({ collection: "templates", where: { slug: { equals: t.slug } }, limit: 1 });
    if (!found.docs.length) await payload.create({ collection: "templates", data: t, context: ctx });
  }

  for (const sample of [
    {
      title: "Example game (replace me)",
      slug: "example-game",
      kind: "game" as const,
      status: "alpha" as const,
      version: "0.1.0",
      summary: "Shows how a game entry looks. Add a cover, a web build URL or an APK, then publish.",
      platforms: ["web" as const, "android" as const],
      engine: "Unity",
      web: { playUrl: "", aspect: "16/9" as const, controls: "WASD to move · Space to jump" },
      testing: {
        open: true,
        whatToTest: "Does the first level load in under 5 seconds?\nAre the controls clear without a tutorial?",
        knownIssues: "Audio can start late on Safari.",
      },
    },
    {
      title: "Example app (replace me)",
      slug: "example-app",
      kind: "app" as const,
      status: "beta" as const,
      version: "1.0.0-beta.2",
      summary: "Shows how an app entry looks. Link a TestFlight or Play testing track, or upload an APK.",
      platforms: ["android" as const, "ios" as const],
      engine: "Expo / React Native",
      web: { playUrl: "", aspect: "9/16" as const },
      testing: { open: true, whatToTest: "Sign-up flow end to end.\nPush notifications on Android 14." },
    },
  ]) {
    await payload.create({ collection: "lab", context: ctx, draft: true, data: { ...sample, _status: "draft" } });
  }

  await payload.create({
    collection: "pages",
    context: ctx,
    draft: false,
    data: {
      _status: "published",
      title: "Home",
      slug: "home",
      meta: { title: `${profile.shortName} — ${profile.role}`, description: profile.metaDescription },
      layout: [
        {
          blockType: "hero",
          eyebrow: profile.title,
          headline: "I design & build\nfast web products",
          intro: profile.intro,
          primaryCta: { label: "View work", href: "#work" },
          secondaryCta: { label: "About me", href: "/about" },
          visual: { kind: "procedural" },
          footnoteLeft: "Scroll for more",
          showClock: true,
          section: { theme: "dark", spacing: "none" },
        },
        {
          blockType: "logoMarquee",
          eyebrow: "Built with & for",
          items: ["Euro 65 Motors", "Endevops", "Bira Solutions", "BCCastings", "BCGym", "Pinoy", "Assetive"].map(
            (label) => ({ label }),
          ),
          speed: 40,
          section: { theme: "light", spacing: "compact" },
        },
        {
          blockType: "featuredWork",
          eyebrow: "Selected work",
          heading: "Products, shipped.",
          cta: { label: "All work", href: "/work" },
          projects: projectIds,
          section: { theme: "light", anchor: "work" },
        },
        {
          blockType: "services",
          eyebrow: "What I do",
          heading: "Design to deployment.",
          intro: "I build fast, scalable web apps with clean, maintainable code.",
          items: services.map((s) => ({ title: s.title, tool: s.tool, body: s.body, icon: s.icon, href: s.href })),
          section: { theme: "dark" },
        },
        {
          blockType: "aboutBento",
          eyebrow: "About",
          stats: stats.map((s) => ({ value: s.value, label: s.label })),
          currentlyLabel: "Currently",
          currentlyText: "Lead Engineer & PM at Bira Solutions and Euro 65 Motors",
          bioHeading: `Hi, I'm ${profile.firstName}`,
          cta: { label: "More about me", href: "/about" },
          showStudies: true,
          showToolbox: true,
          section: { theme: "dark", anchor: "about" },
        },
        {
          blockType: "labGrid",
          eyebrow: "Lab",
          heading: "Games & apps in testing.",
          intro: "Builds I'm actively testing. Play in the browser or grab a build, then tell me what broke.",
          kind: "all",
          limit: 3,
          cta: { label: "Open the lab", href: "/lab" },
          section: { theme: "light" },
        },
        {
          blockType: "impactRail",
          eyebrow: "Impact",
          heading: "Results, not adjectives",
          footnote: "*Measured on shipped products",
          items: impact.map((m) => ({ kind: "metric" as const, value: m.value, label: m.label, source: m.source })),
          section: { theme: "light" },
        },
        {
          blockType: "experienceTable",
          eyebrow: "Experience",
          heading: "Where I've led",
          footnote: "*And what changed",
          includeStudies: true,
          section: { theme: "light" },
        },
        {
          blockType: "bigCta",
          eyebrow: "Ready?",
          headline: "Let's build\nthe next thing",
          body: profile.cta.body,
          primaryCta: { label: profile.cta.button, href: `mailto:${profile.email}` },
          secondaryCta: { label: "See the work", href: "/work" },
          section: { theme: "light" },
        },
      ],
    },
  });

  await payload.create({
    collection: "pages",
    context: ctx,
    draft: true,
    data: {
      _status: "draft",
      title: "Gallery",
      slug: "gallery",
      layout: [
        {
          blockType: "pageHeader",
          eyebrow: "Frames",
          title: "Gallery",
          intro: "Photos from life outside the editor.",
          showArrow: true,
          section: { theme: "light" },
        },
        { blockType: "galleryGrid", images: [], section: { theme: "light" } },
      ],
    },
  });

  payload.logger.info("Seed complete: settings, 3 experience, 7 projects (2 case studies from markdown), templates, home page, gallery (draft), 2 lab examples (draft).");
  process.exit(0);
}

// `payload run` exits once this module finishes importing, so await at top level.
try {
  await run();
} catch (err) {
  console.error(err);
  process.exit(1);
}
