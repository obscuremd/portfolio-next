Portfolio of Erhenede Daniel. Next.js 16, GSAP and Lenis, no CMS: everything on the site is plain data in src/content.

Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3100.

Where things live

- src/content/projects.ts: the projects. Order here is the order on /work. Each project has its card, case-study sections, credits and an optional APK download.
- src/content/site.ts: your name, links, nav, experience, and the home page sections from top to bottom.
- src/content/types.ts: what each field means.
- public/work/<slug>/: project images, 2400×1500 JPEGs (16:10).
- The résumé at /resume (and the CV tab on every page) is built from the same data. Only its headline and summary live apart, in `resume` in src/content/site.ts. Each job's `stack` and highlights come from `experience`; `printHighlights` on a job sets how many of them go on the résumé. The PDF at /resume.pdf is drawn at build time by src/lib/resume-pdf.tsx in the same layout as the on-screen sheet (src/components/resume/resume-sheet.tsx), so a design change goes in both.
- Share previews (the card LinkedIn, X or WhatsApp shows for a link) are drawn at build time by the opengraph-image.tsx file next to each page, using src/lib/og.tsx. They pick up project titles, subtitles, covers and tags on their own. Set siteUrl in src/content/site.ts if the domain changes, or NEXT_PUBLIC_SITE_URL on the host.

Add a project

1. Put its images in public/work/<slug>/ (cover.jpg plus a few more).
2. Copy an existing entry in src/content/projects.ts, change the slug, text and image names.
3. Set featured: true to show it on the home page.

Publish a new APK

APKs are too big for the repo, so they live on the "builds" release on GitHub and the site links to them.

```bash
gh release upload builds path/to/App-1.2.apk --clobber
```

Then in src/content/projects.ts update the project's download: filename, size (stat -f %z file.apk), version and sha256 (shasum -a 256 file.apk).

Check before pushing

```bash
npm run typecheck && npm run lint && npm run build
```
