/**
 * Single source of content for the portfolio, carried over from
 * obs-portfolio-md.netlify.app. Fields marked `draft: true` or values
 * containing "[confirm]" are new copy proposed for the redesign and
 * need your sign-off before launch.
 */

export const profile = {
  name: "Erhenede Mudiaga Daniel",
  shortName: "Erhenede Daniel",
  firstName: "Daniel",
  role: "Design Engineer",
  title: "FullStack JavaScript Developer",
  intro:
    "I'm Daniel, a fullstack developer skilled in Next.js, Node.js, and React. I build fast web apps and create my own products.",
  bio: "I'm Erhenede Mudiaga Daniel, a frontend-focused fullstack developer specializing in JavaScript, TypeScript, and frameworks like Next.js, React, and Node.js. I build fast, scalable web apps with clean, maintainable code.",
  metaDescription: "Portfolio of Erhenede Daniel, Design Engineer and fullstack JavaScript developer based in Lagos.",
  location: "Lagos, Nigeria",
  timezone: "Africa/Lagos",
  languages: ["English"],
  email: "md.erhenede@gmail.com",
  resume: "/cv.pdf",
  scheduleCall: "https://cal.com/", // [confirm] your booking link
  avatar: "/images/profile.png", // copy from the old site's public/images
  socials: [
    { label: "GitHub", href: "https://github.com/obscuremd/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/erhenede-mudiaga-298a82276/" },
    { label: "Email", href: "mailto:md.erhenede@gmail.com" },
  ],
  cta: {
    heading: "Ready to take your digital experience to the next level",
    body: "Reach out to me for collaboration, feedback, or just to say hello!",
    button: "Let's get in touch",
  },
} as const;

export type Project = {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  year: string;
  client?: string;
  liveUrl?: string;
  cover?: string;
  hasCaseStudy: boolean;
  featured: boolean;
};

export const projects: Project[] = [
  {
    slug: "assetive",
    title: "Assetive",
    summary:
      "Developing a smart cloud storage solution focused on secure file storage, data protection, and intelligent recovery capabilities.",
    tags: ["Next.js", "Node.js", "MongoDB", "Clerk"],
    year: "2025",
    liveUrl: "https://storage-blush-eight.vercel.app/",
    cover: "/images/projects/assetive/Project-1.png",
    hasCaseStudy: true,
    featured: true,
  },
  {
    slug: "euro65-inventory",
    title: "Euro 65 Inventory System",
    summary:
      "Inventory management for incoming and sold vehicles, plus an executive sales dashboard for remote performance monitoring.",
    tags: ["Product", "Dashboard", "Fullstack"],
    year: "2025",
    client: "Euro 65 Motors",
    hasCaseStudy: false,
    featured: true,
  },
  {
    slug: "pinoy",
    title: "Pinoy",
    summary: "A delivery application designed and built end to end as the sole developer and UX/UI designer.",
    tags: ["UX/UI", "Fullstack"],
    year: "2024",
    client: "Endevops",
    hasCaseStudy: false,
    featured: true,
  },
  {
    slug: "bccastings",
    title: "BCCastings",
    summary: "Talent portfolio and recruiter job board.",
    tags: ["Web Design", "Development"],
    year: "2025",
    client: "Bira Solutions",
    hasCaseStudy: false,
    featured: true,
  },
  {
    slug: "portfolio",
    title: "Portfolio v1",
    summary:
      "A portfolio built to showcase my work using modern design libraries such as ShadCN UI and Aceternity UI.",
    tags: ["Next.js", "ShadCN UI", "Aceternity UI"],
    year: "2024",
    liveUrl: "https://obs-new-portfolio.netlify.app/",
    cover: "/images/projects/portfolio/Project.png",
    hasCaseStudy: true,
    featured: true,
  },
  {
    slug: "rwa-platform",
    title: "RWA Asset Platform",
    summary: "AI-powered blockchain platform for secure storage and management of Real-World Assets.",
    tags: ["Blockchain", "AI"],
    year: "2024",
    client: "Endevops",
    hasCaseStudy: false,
    featured: false,
  },
  {
    slug: "bcgym",
    title: "BCGym",
    summary: "Modern gym website.",
    tags: ["Web Design", "Development"],
    year: "2025",
    client: "Bira Solutions",
    hasCaseStudy: false,
    featured: false,
  },
];

export type Experience = {
  company: string;
  role: string;
  period: string;
  highlights: string[];
};

export const experience: Experience[] = [
  {
    company: "Bira Solutions",
    role: "Lead Software Engineer & Product Manager",
    period: "Nov 2025 – Present",
    highlights: [
      "Led planning, design, development, and deployment of multiple web applications for internal teams and external clients.",
      "Built BCCastings (talent portfolio & recruiter job board) and BCGym, increasing client engagement by 35–50%.",
      "Achieved 100% client satisfaction across delivered platforms.",
      "Workflow improvements cut project turnaround time by 25%.",
    ],
  },
  {
    company: "Euro 65 Motors",
    role: "Lead Software Engineer & Product Manager",
    period: "Feb 2025 – Present",
    highlights: [
      "Led end-to-end development of an Inventory Management System for incoming and sold vehicles.",
      "Interface for non-technical staff cut onboarding and training time by 60%.",
      "Executive sales dashboard increased management efficiency by 40%.",
      "Filtering, quick search, and streamlined navigation reduced task completion time by 35%.",
    ],
  },
  {
    company: "Endevops",
    role: "Lead Software Engineer",
    period: "Dec 2023 – Jan 2025",
    highlights: [
      "Led an AI-powered blockchain platform for Real-World Assets; improved transaction processing speed by 30%.",
      "Designed and built Pinoy, a delivery app, as sole developer and UX/UI designer; onboarding efficiency up 40%.",
      "End-to-end architecture reduced system errors during testing by 90%.",
      "User research and A/B testing increased retention by 25%.",
    ],
  },
];

export const studies = [
  { school: "Bells University of Technology", detail: "Studied Computer Science." },
  { school: "Nupat Technologies", detail: "Learnt FullStack Development." },
];

/** Home "services" cards. Each gets a real-time 3D icon. */
export const services = [
  {
    title: "Product Design",
    tool: "Figma",
    body: "Creating and prototyping intuitive, user-centric designs using Figma.",
    icon: "design",
    href: "/work",
  },
  {
    title: "Software Engineering",
    tool: "Next.js, React & Node.js",
    body: "Responsive, fast web applications in Next.js and React, backed by scalable Node.js APIs and databases.",
    icon: "code",
    href: "/work",
  },
  {
    title: "Game Development",
    tool: "Prototypes & play-tests",
    body: "Building games and interactive prototypes, then putting early builds in front of players in the Lab.",
    icon: "game",
    href: "/lab",
  },
] as const;

/** About page skills (Site settings). */
export const skills = [
  {
    title: "Product Design",
    tool: "Figma",
    body: "Creating and prototyping intuitive, user-centric designs using Figma.",
  },
  {
    title: "Frontend Engineering",
    tool: "Next.js & React",
    body: "Transforming design concepts into responsive, functional web applications with Next.js and React.",
  },
  {
    title: "Backend & APIs",
    tool: "Node.js & MongoDB",
    body: "Developing scalable backend systems, including databases and APIs, with Node.js and MongoDB.",
  },
];

export const toolbox = [
  "Figma",
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "MongoDB",
  "Tailwind CSS",
  "ShadCN UI",
  "GSAP",
  "Clerk",
  "Vercel",
];

/** Measured results from the experience section, used in place of testimonials. */
export const impact = [
  { value: "60%", label: "less onboarding & training time", source: "Euro 65 Motors · Inventory System" },
  { value: "40%", label: "higher management efficiency", source: "Euro 65 Motors · Sales Dashboard" },
  { value: "35%", label: "faster task completion", source: "Euro 65 Motors · Inventory System" },
  { value: "30%", label: "faster transaction processing", source: "Endevops · RWA Platform" },
  { value: "90%", label: "fewer system errors in testing", source: "Endevops · Pinoy" },
  { value: "25%", label: "higher user retention", source: "Endevops · Pinoy" },
  { value: "100%", label: "client satisfaction", source: "Bira Solutions" },
  { value: "35–50%", label: "more client engagement", source: "Bira Solutions · BCCastings & BCGym" },
];

/** [confirm] Proposed headline stats for the About bento. */
export const stats = [
  { value: "3+", label: "Years shipping products" },
  { value: "7+", label: "Products launched" },
  { value: "3", label: "Teams led" },
];

export const gallery = Array.from({ length: 14 }, (_, i) => `/images/gallery/img-${String(i + 1).padStart(2, "0")}.jpg`);

export const nav = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Gallery", href: "/gallery" },
];
