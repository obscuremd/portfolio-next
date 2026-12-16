import type { Experience, Page, Resume, Settings } from "./types";

/*
  Everything about you and the home page. Projects are in ./projects.ts.
*/

export const settings: Settings = {
  name: "Erhenede Mudiaga Daniel",
  shortName: "Erhenede Daniel",
  firstName: "Daniel",
  role: "Design Engineer",
  title: "Web, mobile & games",
  intro:
    "I'm Daniel, a design engineer. I build web products, Android apps and games, from the first sketch to the build you can install.",
  bio: "I'm Erhenede Mudiaga Daniel, a frontend-focused fullstack developer. I work in React, Next.js and Angular on the web, C# and PostgreSQL on the backend, React Native and Kotlin on mobile, and Godot for games, and I care about clean, maintainable code as much as the pixels.",
  metaDescription:
    "Portfolio of Erhenede Daniel, a design engineer in Lagos building web products, Android apps and games.",
  email: "md.erhenede@gmail.com",
  // The live site. Share previews (Open Graph) use it for absolute links; change it when you add a custom domain.
  siteUrl: "https://portfolio-next-seven-gold.vercel.app",
  scheduleCallUrl: null,
  location: "Lagos, Nigeria",
  timezone: "Africa/Lagos",
  availability: "Available worldwide",
  languages: ["English"],
  resumeUrl: "/resume",
  socials: [
    { label: "GitHub", url: "https://github.com/obscuremd/" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/erhenede-mudiaga-298a82276/" },
    { label: "Email", url: "mailto:md.erhenede@gmail.com" },
  ],
  nav: [
    { label: "Work", href: "/work" },
    { label: "Apps", href: "/apps" },
    { label: "About", href: "/about" },
  ],
  navCtaLabel: "Let's talk",
  preloader: true,
  studies: [
    { school: "Bells University of Technology", detail: "Studied Computer Science." },
    { school: "Nupat Technologies", detail: "Learnt FullStack Development." },
  ],
  skills: [
    { title: "Product Design", tool: "Figma", body: "Creating and prototyping intuitive, user-centric designs in Figma." },
    {
      title: "Web Engineering",
      tool: "React, Next.js & Angular",
      body: "Responsive, fast web applications, from marketing sites to large enterprise dashboards.",
    },
    {
      title: "Backend",
      tool: "C#, .NET & Node.js",
      body: "APIs and services behind the apps, from auth and workflows to real-time updates.",
    },
    {
      title: "Databases",
      tool: "PostgreSQL & SQL",
      body: "Relational schemas, queries and reports, plus MongoDB where a document store fits better.",
    },
    {
      title: "Mobile",
      tool: "React Native, Kotlin & Compose",
      body: "Cross-platform apps in React Native and Expo, and native Android interfaces for phones, tablets and foldables.",
    },
    { title: "Games", tool: "Godot & C#", body: "Small, polished mobile games, tested on real phones from the first build." },
  ],
  toolbox: [
    "Figma",
    "TypeScript",
    "React",
    "Next.js",
    "Angular",
    "React Native",
    "C#",
    ".NET",
    "Node.js",
    "Java",
    "PostgreSQL",
    "SQL",
    "MongoDB",
    "Kotlin",
    "Jetpack Compose",
    "Godot",
    "Tailwind CSS",
    "GSAP",
  ],
  footerNote: "Built with Next.js, GSAP and Lenis.",
};

/** Newest first. Leave highlights empty until there's something to say. */
export const experience: Experience[] = [
  {
    company: "Verbenalogic",
    role: "Software Engineer",
    period: "Oct 2026 – Present",
    stack: ["Angular", "TypeScript", "C#"],
    // Client products are described, not named.
    highlights: [
      "Building the HR module of a cloud ERP: 16 Angular pages for leave, appraisals, recruitment, onboarding and training, each tied into approval workflows.",
      "Added real-time notifications across the ERP with SignalR and Firebase push: a notification bell and inbox that open the exact chat or task.",
      "Shipped admissions, course-registration and lecturer pages for a school portal and management system, and distributor tools for a device-tracking platform.",
      "Modernised the in-house Angular component library and its documentation site, then rolled its new card actions out to 116 ERP pages.",
    ].map((text) => ({ text })),
    printHighlights: 4,
  },
  {
    company: "Euro 65 Motors",
    role: "Lead Software Engineer & Product Manager",
    period: "Feb 2025 – Present",
    stack: ["React", "React Native", "Java", "Spring Boot"],
    highlights: [
      "Led end-to-end development of an Inventory Management System for incoming and sold vehicles.",
      "Interface for non-technical staff cut onboarding and training time by 60%.",
      "Executive sales dashboard increased management efficiency by 40%.",
      "Filtering, quick search, and streamlined navigation reduced task completion time by 35%.",
    ].map((text) => ({ text })),
  },
  {
    company: "Bira Solutions",
    role: "Lead Software Engineer & Product Manager",
    period: "Nov 2025 – Sep 2026",
    stack: ["TypeScript", "Next.js", "React Native", "Expo", "C#"],
    highlights: [
      "Led planning, design, development, and deployment of multiple web applications for internal teams and external clients.",
      "Built BCCastings (talent portfolio & recruiter job board) and BCGym, increasing client engagement by 35–50%.",
      "Achieved 100% client satisfaction across delivered platforms.",
      "Workflow improvements cut project turnaround time by 25%.",
    ].map((text) => ({ text })),
  },
  {
    company: "Endevops",
    role: "Lead Software Engineer",
    period: "Dec 2023 – Jan 2025",
    stack: ["React", "React Native", "C#", "Java"],
    highlights: [
      "Led an AI-powered blockchain platform for Real-World Assets; improved transaction processing speed by 30%.",
      "Designed and built Pinoy, a delivery app, as sole developer and UX/UI designer; onboarding efficiency up 40%.",
      "End-to-end architecture reduced system errors during testing by 90%.",
      "User research and A/B testing increased retention by 25%.",
    ].map((text) => ({ text })),
  },
];

/**
  The printable résumé at /resume (and the CV tab on every page). It reuses
  your settings, experience, projects and skills; this is only what's
  specific to the printed page.
*/
export const resume: Resume = {
  headline: "Web products, Android apps and games, from the first sketch to the build you can install.",
  summary:
    "I'm a frontend-focused fullstack developer who designs what I build: React, Next.js and Angular on the web, C#, Node.js and PostgreSQL behind them, React Native and Kotlin on mobile, and Godot with C# for games. I've led teams and shipped products in automotive, recruitment, fitness, fintech and enterprise software.",
  highlightsPerJob: 2,
};

/** Measured results from the jobs above. */
const impact = [
  { value: "60%", label: "less onboarding & training time", source: "Euro 65 Motors · Inventory System" },
  { value: "40%", label: "higher management efficiency", source: "Euro 65 Motors · Sales Dashboard" },
  { value: "35%", label: "faster task completion", source: "Euro 65 Motors · Inventory System" },
  { value: "30%", label: "faster transaction processing", source: "Endevops · RWA Platform" },
  { value: "90%", label: "fewer system errors in testing", source: "Endevops · Pinoy" },
  { value: "25%", label: "higher user retention", source: "Endevops · Pinoy" },
  { value: "100%", label: "client satisfaction", source: "Bira Solutions" },
  { value: "35–50%", label: "more client engagement", source: "Bira Solutions · BCCastings & BCGym" },
];

/** The home page, top to bottom. Reorder, remove or edit sections here. */
export const home: Page = {
  title: "Home",
  slug: "home",
  layout: [
    {
      blockType: "hero",
      eyebrow: "Design engineer",
      headline: "I design & build\napps, games & the web",
      intro: settings.intro,
      primaryCta: { label: "View work", href: "#work" },
      secondaryCta: { label: "Get the apps", href: "/apps" },
      visual: { kind: "procedural" },
      footnoteLeft: "Scroll for more",
      showClock: true,
      section: { theme: "dark", spacing: "none" },
    },
    {
      blockType: "logoMarquee",
      eyebrow: "Built with & for",
      items: ["Verbenalogic", "Euro 65 Motors", "Endevops", "Bira Solutions", "BCCastings", "BCGym", "Pinoy", "Bonvilla"].map((label) => ({ label })),
      speed: 40,
      section: { theme: "light", spacing: "compact" },
    },
    {
      blockType: "featuredWork",
      eyebrow: "Selected work",
      heading: "Made, shipped, installable.",
      cta: { label: "All work", href: "/work" },
      section: { theme: "light", anchor: "work" },
    },
    {
      blockType: "services",
      eyebrow: "What I do",
      heading: "Design to deployment.",
      intro: "From the first Figma frame to the build on your phone. Four things I do, each with a project that shows it.",
      items: [
        {
          title: "Product design",
          tool: "Figma",
          body: "Interfaces people understand at a glance. Flows, wireframes and clickable prototypes, settled before a line of code.",
          deliverables: ["User flows", "Wireframes", "Prototypes", "Design systems"],
          project: "artwand",
        },
        {
          title: "Web & backend",
          tool: "React · Next.js · Angular · C# · .NET · Node.js · PostgreSQL",
          body: "Fast, accessible web apps and the APIs, auth, payments and databases behind them, from online stores to ERP modules.",
          deliverables: ["Web apps", "Dashboards & admin", "APIs & auth", "Payments", "Real-time updates"],
          project: "bonvilla",
        },
        {
          title: "Mobile apps",
          tool: "Kotlin · Jetpack Compose · React Native · Expo",
          body: "Native Android and cross-platform apps that feel at home on phones, tablets and foldables, shipped as builds you can install.",
          deliverables: ["Android apps", "Cross-platform apps", "Tablet & foldable layouts", "Installable builds"],
          project: "mihon-fork",
        },
        {
          title: "Games",
          tool: "Godot · C#",
          body: "Cosy mobile games with their own art direction and UI, built to be played with one thumb and tested on real phones.",
          deliverables: ["Game design", "Art direction", "Game UI", "Mobile builds"],
          project: "sweeties",
        },
      ],
      section: { theme: "dark" },
    },
    {
      blockType: "aboutBento",
      eyebrow: "About",
      stats: [
        { value: "3+", label: "Years shipping products" },
        { value: "7+", label: "Products launched" },
        { value: "3", label: "Teams led" },
      ],
      currentlyLabel: "Currently",
      currentlyText: "Software Engineer at Verbenalogic, and Lead Engineer & PM at Euro 65 Motors",
      bioHeading: `Hi, I'm ${settings.firstName}`,
      cta: { label: "More about me", href: "/about" },
      showStudies: true,
      showToolbox: true,
      section: { theme: "dark", anchor: "about" },
    },
    {
      blockType: "appDownloads",
      eyebrow: "Apps",
      heading: "Install the builds.",
      intro: "None of these are on the Play Store yet. Download the APK, install it on an Android device, and tell me what breaks.",
      cta: { label: "How to install", href: "/apps" },
      section: { theme: "light" },
    },
    {
      blockType: "impactRail",
      eyebrow: "Impact",
      heading: "Results, not adjectives",
      footnote: "*Measured on shipped products",
      items: impact.map((m) => ({ kind: "metric" as const, ...m })),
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
      body: "Reach out for collaboration, feedback, or just to say hello.",
      primaryCta: { label: "Let's get in touch", href: `mailto:${settings.email}` },
      secondaryCta: { label: "See the work", href: "/work" },
      section: { theme: "light" },
    },
  ],
};
