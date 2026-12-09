/**
 * The templates the seed puts in the Templates collection. After that they
 * live in the CMS, where they can be edited or added to.
 */

export const PROJECT_TEMPLATE = `---
collection: projects
title: Project name
slug: project-name
subtitle: One line on what it is
summary: Two or three sentences for the project card and search results.
client: Client or Personal
role: Design & Engineering
year: "2026"
timeframe: 3 months
liveUrl: https://example.com
tags: [Web app, Dashboard]
featured: false
order: 0
caseStudy: true
---

<!--
  How this file maps onto the case study page:

  ## Heading {theme=dark}      a new section; the heading shows as its ( LABEL )
                               options: theme=light|dark  spacing=compact|none  anchor=name
  > A big line                 the large statement at the top of a section
  ### Card title               a feature card; the text under it is the card body.
                               A line with --- ends the cards so normal text can follow.
  #button [Label](https://…)   a button. Add style=outline or style=text, and new-tab.
  #image id=name layout=…      an image slot. After you upload this file, the CMS shows an
                               upload box for it. layout=single|full|row|grid|carousel|scroll
                               count=4 (how many), aspect=16/9|4/3|1/1|4/5…, caption="…"
                               Keep the id the same and re-uploads keep its images.
  #marquee items="A, B, C"     words that scroll across the page

  Anything else is normal markdown: paragraphs, **bold**, [links](https://…), lists.
  The cover image isn't in here: upload it on the project's Card tab.
  Comments like this one are ignored. Delete what you don't need.
-->

## Overview

> The one sentence that sums the project up.

What the brief was, who it was for, and what you built. Keep it to a short paragraph or two.

#button [Visit live site](https://example.com) new-tab

## What it does

### First feature
What it does and why it matters.

### Second feature
What it does and why it matters.

### Third feature
What it does and why it matters.

### Fourth feature
What it does and why it matters.

#image id=screens layout=carousel count=4 aspect=16/10 caption="Main screens"

## The challenge

> The hardest problem, in one line.

What made it hard, and how you approached it.

## Built with {theme=dark}

#marquee items="Figma, Next.js, Node.js, MongoDB, Vercel"

## Outcome

> What changed because of it.

Results, numbers, what you learned.

#image id=details layout=row count=3 aspect=4/5
`;

export const PAGE_TEMPLATE = `---
collection: pages
title: Page title
slug: page-title
metaTitle: ""
metaDescription: One sentence for search results and link previews.
---

<!--
  ## Heading {theme=dark}      a new section (theme=light|dark, spacing=compact|none, anchor=name)
  > A big line                 statement
  ### Card title               a feature card; --- ends the cards
  #button [Label](/work)       a button (style=outline|text, new-tab)
  #image id=name layout=…      an image slot: single|full|row|grid|carousel|scroll, count=, aspect=, caption=
  #marquee items="A, B, C"     scrolling words
  Normal markdown for everything else. Comments are ignored.
-->

## Intro

> A big opening line.

A paragraph or two introducing the page.

#button [See my work](/work)
#button [Get in touch](mailto:hello@example.com) style=outline

#image id=hero layout=full aspect=21/9

## Details

Body text, lists and links.

#image id=gallery layout=grid count=6 aspect=4/3
`;

export const DEFAULT_TEMPLATES = [
  {
    name: "Project case study",
    slug: "project-case-study",
    target: "projects" as const,
    description: "Overview, feature cards, a screen carousel, the challenge, the stack and the outcome.",
    markdown: PROJECT_TEMPLATE,
  },
  {
    name: "Simple page",
    slug: "simple-page",
    target: "pages" as const,
    description: "An intro with buttons, a full-width image and a gallery grid.",
    markdown: PAGE_TEMPLATE,
  },
];
