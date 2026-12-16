import type { Download, Media, MdImageBlock, Project } from "./types";

/*
  The work on the site. Edit this file to change a project; the order here
  is the order on the Work page.

  Images live in public/work/<slug>/ (2400×1500 JPEGs).
  App builds are files on the "builds" release of this repo on GitHub:
  upload a new APK with
    gh release upload builds path/to/file.apk --clobber
  then update `filename`, `size`, `version` and `sha256` below.
  Size in bytes: stat -f %z file.apk · checksum: shasum -a 256 file.apk
*/

const RELEASE = "https://github.com/obscuremd/portfolio-next/releases/download/builds";

const shot = (slug: string, file: string, alt: string): Media => ({
  url: `/work/${slug}/${file}.jpg`,
  alt,
  width: 2400,
  height: 1500,
});

const apk = (d: Omit<Download, "url" | "platform">): Download => ({ ...d, platform: "android", url: `${RELEASE}/${d.filename}` });

/** A wide image between sections. */
const wide = (key: string, image: Media, caption?: string): MdImageBlock => ({
  blockType: "mdImage",
  key,
  layout: "full",
  aspect: "16/10",
  images: [image],
  caption,
});

/** Two or more images side by side. */
const pair = (key: string, images: Media[], caption?: string): MdImageBlock => ({
  blockType: "mdImage",
  key,
  layout: "grid",
  aspect: "16/10",
  images,
  caption,
});

// ---------------------------------------------------------------- ArtWand

const artwand = {
  cover: shot("artwand", "cover", "ArtWand on a tablet: a sunset painting with the colour wheel and brush library open"),
  canvas: shot("artwand", "canvas", "A tablet showing a full-screen painting with ArtWand's slim toolbars"),
  panels: shot("artwand", "panels", "ArtWand's brush library, colour wheel and layers panels laid out side by side"),
  tools: shot("artwand", "tools", "Two tablets showing ArtWand's actions and adjustments menus"),
};

// ---------------------------------------------------------------- ArtWand 3D

const artwand3d = {
  cover: shot("artwand-3d", "cover", "ArtWand 3D: a gold lion head sculpted in SculptForge"),
  lion: shot("artwand-3d", "lion", "The same lion sculpt rendered in clay and in gold"),
};

// ---------------------------------------------------------------- Bonvilla

const bonvilla = {
  cover: shot("bonvilla", "cover", "Bonvilla's home page, Move with intention, on a laptop and a phone"),
  product: shot("bonvilla", "product", "A Bonvilla product page for the Studio Duo Set"),
  mobile: shot("bonvilla", "mobile", "Three phones showing Bonvilla's home, collection and product pages"),
  stack: shot("bonvilla", "stack", "Bonvilla's shop grid and Made with care page, stacked"),
};

// ---------------------------------------------------------------- Mihon

const mihon = {
  cover: shot("mihon-fork", "cover", "Mihon Neon on three phones: library, manga details and reader"),
  screens: shot("mihon-fork", "screens", "Five Mihon Neon screens in a row, from library to settings"),
  discover: shot("mihon-fork", "discover", "Mihon Neon's Home and Discover screens: a front page for your library"),
};

// ---------------------------------------------------------------- Sweeties

const sweeties = {
  cover: shot("sweeties", "cover", "Sweeties on three phones: the island, the hub and the egg screen"),
  dayNight: shot("sweeties", "day-night", "The Sweeties island by day and the tower by night"),
  battle: shot("sweeties", "battle", "A Sweeties battle with the timing ring, tap on gold for a critical"),
  screens: shot("sweeties", "screens", "A spread of Sweeties screens: hatching, cooking, the level road and battles"),
};

export const projects: Project[] = [
  {
    slug: "artwand",
    title: "ArtWand",
    subtitle: "A painting app for Android tablets",
    summary:
      "A new interface for the open-source ProCraft painting engine: floating panels you can drag anywhere, a colour wheel, and a dark UI that keeps the canvas in front.",
    featured: true,
    status: "beta",
    kind: "app",
    cover: artwand.cover,
    tags: ["Kotlin", "Jetpack Compose", "Rust", "Android"],
    client: "Personal",
    role: "Product design, Android UI",
    year: "2026",
    download: apk({
      filename: "ArtWand-0.0.5-beta.apk",
      size: 28944373,
      version: "0.0.5 beta",
      requirements: "Android 9 or later · 64-bit (arm64)",
      note: "Made for tablets.",
      sha256: "fcea929fabee86a513ece78f26989b9a0a3963de2fa7d0d7f6256c30d49544ac",
    }),
    credits: [
      "Built on [ProCraft](https://github.com/artcraft-android/procraft) by the artcraft-android contributors, MIT or Apache-2.0.",
      "The Dusk painting in the screenshots is ProCraft's demo artwork.",
    ],
    caseStudy: {
      enabled: true,
      content: [
        {
          blockType: "mdSection",
          heading: "Overview",
          body: [
            { blockType: "mdStatement", text: "Painting apps on Android bury the canvas under toolbars. ArtWand gives it back." },
            {
              blockType: "mdText",
              richText: [
                "ArtWand starts from ProCraft, an open-source painting app with a Rust engine and a wgpu renderer. The engine already did the hard parts: brushes and a brush studio, layers with blend modes, adjustments, selection and transform, animation, and export to PSD, PDF, GIF and MP4.",
                "I kept the engine and rebuilt the interface on top of it in Jetpack Compose: about 2,500 new lines across 60 files.",
              ],
            },
          ],
        },
        { blockType: "mdSection", section: { spacing: "none" }, body: [wide("canvas", artwand.canvas)] },
        {
          blockType: "mdSection",
          heading: "Interface",
          body: [
            {
              blockType: "mdFeatures",
              items: [
                { title: "Islands", body: "Every panel is a dark, floating island. Drag one anywhere and it snaps to the nearest edge." },
                { title: "Dials", body: "Brush size and opacity sit on two dials beside the canvas, always in reach." },
                { title: "Colour wheel", body: "A flower-shaped wheel with swatches and a hex field, in a popover that stays out of the way." },
                { title: "Your setup", body: "UI size, accent colour and a light mode, for long sessions." },
              ],
            },
            pair("panels", [artwand.panels, artwand.tools], "Brushes, colours and layers · actions and adjustments"),
          ],
        },
        {
          blockType: "mdSection",
          heading: "Built with",
          body: [
            {
              blockType: "mdText",
              richText:
                "Kotlin and Jetpack Compose for the interface, with Figma-style sliders and popovers. Underneath, ProCraft's Rust engine draws through wgpu. One accent, #0D99FF, on islands of #161616 with a #2B2B2B hairline.",
            },
          ],
        },
      ],
    },
  },
  {
    slug: "bonvilla",
    title: "Bonvilla",
    subtitle: "An online store for premium women's gymwear",
    summary:
      "The whole store for a women's activewear brand: shop, product pages, cart and Paystack checkout, plus an admin for products, orders and content.",
    featured: true,
    status: "live",
    kind: "web",
    cover: bonvilla.cover,
    tags: ["Next.js", "MongoDB", "Paystack", "GSAP"],
    client: "Bonvilla",
    role: "Design, full-stack development",
    year: "2026",
    liveUrl: "https://bonvilla-ruby.vercel.app",
    sourceUrl: "https://github.com/obscuremd/bonvilla",
    caseStudy: {
      enabled: true,
      content: [
        {
          blockType: "mdSection",
          heading: "Overview",
          body: [
            { blockType: "mdStatement", text: "Move with intention." },
            {
              blockType: "mdText",
              richText:
                "Bonvilla sells premium gymwear for women. I designed and built the store end to end: shopping by category, product pages, a cart, and checkout through Paystack, with slow, editorial motion that lets the photography lead.",
            },
          ],
        },
        { blockType: "mdSection", section: { spacing: "none" }, body: [wide("product", bonvilla.product)] },
        {
          blockType: "mdSection",
          heading: "Behind the store",
          body: [
            {
              blockType: "mdFeatures",
              items: [
                { title: "Admin", body: "Products, categories, orders, customers and page content, managed from an admin built into the site." },
                { title: "Payments", body: "Paystack checkout, with order emails sent over SMTP." },
                { title: "Media", body: "Product photos upload straight to Cloudinary." },
                { title: "Accounts", body: "Customer sign-in with JWT sessions." },
              ],
            },
            pair("mobile", [bonvilla.mobile, bonvilla.stack], "On phones · the shop and brand pages"),
          ],
        },
        {
          blockType: "mdSection",
          heading: "Built with",
          body: [
            {
              blockType: "mdText",
              richText:
                "Next.js 16 with the App Router, deployed on Vercel. MongoDB Atlas through Mongoose for the catalogue and orders. GSAP, Lenis and Motion for scrolling and page transitions.",
            },
            { blockType: "mdButton", label: "Visit the store", href: "https://bonvilla-ruby.vercel.app", newTab: true },
          ],
        },
      ],
    },
  },
  {
    slug: "mihon-fork",
    title: "Mihon Neon",
    subtitle: "A new look and new reading modes for the Mihon manga reader",
    summary:
      "My fork of Mihon, the open-source manga reader for Android: a Neon design system, a new Home and Discover with recommendations, book-style reading with a page curl, and layouts for foldables.",
    featured: true,
    status: "beta",
    kind: "app",
    cover: mihon.cover,
    tags: ["Kotlin", "Jetpack Compose", "Android", "Open source"],
    client: "Personal",
    role: "Design, Android development",
    year: "2026",
    sourceUrl: "https://github.com/obscuremd/mihon",
    download: apk({
      filename: "Mihon-Neon-0.21.3-arm64.apk",
      size: 67279187,
      version: "0.21.3",
      requirements: "Android 8 or later · 64-bit (arm64)",
      note: "Debug build. It installs next to the official Mihon, so your library there is untouched.",
      sha256: "e199e6efd802a031f34e9fa63d643bf875d0b149a82034c74474306a00d5af2d",
    }),
    credits: [
      "A fork of [Mihon](https://github.com/mihonapp/mihon), Apache-2.0.",
      "Manga covers in the screenshots belong to their publishers.",
    ],
    caseStudy: {
      enabled: true,
      content: [
        {
          blockType: "mdSection",
          heading: "Overview",
          body: [
            { blockType: "mdStatement", text: "Same library, different personality." },
            {
              blockType: "mdText",
              richText:
                "Mihon is the open-source manga reader for Android that carried on from Tachiyomi. I forked it to give it a darker, more expressive interface, a front page worth opening, and a way to read long-form books that feels like paper.",
            },
          ],
        },
        { blockType: "mdSection", section: { spacing: "none" }, body: [wide("screens", mihon.screens)] },
        {
          blockType: "mdSection",
          heading: "Neon",
          body: [
            {
              blockType: "mdFeatures",
              items: [
                { title: "Dark first", body: "Near-black surfaces made for reading at night, with colour only where it means something." },
                { title: "Gradient accents", body: "The accent is a gradient stroke on a 12% tint, never a solid block." },
                { title: "Genre colours", body: "Each genre gets its own accent, so a shelf reads at a glance." },
                { title: "Display size", body: "Five sizes from XS to XL, on a 4dp spacing grid." },
              ],
            },
          ],
        },
        { blockType: "mdSection", section: { spacing: "none" }, body: [wide("discover", mihon.discover)] },
        {
          blockType: "mdSection",
          heading: "Reading",
          body: [
            {
              blockType: "mdFeatures",
              items: [
                { title: "Home & Discover", body: "Trending, popular and latest updates from your sources, plus recommendations from what you read." },
                { title: "Book mode", body: "Turn pages with a page curl, like a printed book." },
                { title: "Foldables", body: "Layouts that adapt as a foldable opens and closes." },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    slug: "sweeties",
    title: "Sweeties",
    subtitle: "A cosy mobile game about hatching, cooking and climbing",
    summary:
      "A portrait game for phones, made in Godot: your steps warm eggs, cooking decides what hatches, and the sweeties you raise build an island and climb a tower. In development.",
    featured: true,
    status: "in-progress",
    kind: "game",
    cover: sweeties.cover,
    tags: ["Godot 4", "GDScript", "Game design", "Android"],
    client: "Personal",
    role: "Game design, development",
    year: "2026",
    download: apk({
      filename: "Sweeties-0.2-test.apk",
      size: 87209744,
      version: "0.2 test",
      requirements: "Android 7 or later · 64-bit (arm64)",
      note: "Early test build. Expect rough edges and missing pieces.",
      sha256: "96ed5ea12c618b9cfb98473a4c194161cf76ee47cfce67ac68c9050a04b2f620",
    }),
    caseStudy: {
      enabled: true,
      content: [
        {
          blockType: "mdSection",
          heading: "Overview",
          body: [
            { blockType: "mdStatement", text: "Walk to warm the eggs. Cook to decide who hatches. Climb the tower with what you raise." },
            {
              blockType: "mdText",
              richText:
                "Sweeties is a game I'm making in Godot 4, played in portrait on a phone. It's still in development, so the build here is an early test.",
            },
          ],
        },
        { blockType: "mdSection", section: { spacing: "none" }, body: [wide("day-night", sweeties.dayNight, "Build by day · climb by night")] },
        {
          blockType: "mdSection",
          heading: "The loop",
          body: [
            {
              blockType: "mdFeatures",
              items: [
                { title: "Walk", body: "The steps you take turn into moves, and into warmth for your eggs." },
                { title: "Cook", body: "Dishes and coloured wisps decide which sweetie hatches." },
                { title: "Collect", body: "21 sweeties across 7 flavour families." },
                { title: "Build & climb", body: "Grow your island, then climb an 8-floor tower joined by bridges, ladders and staircases." },
              ],
            },
          ],
        },
        { blockType: "mdSection", section: { spacing: "none" }, body: [wide("battle", sweeties.battle)] },
        {
          blockType: "mdSection",
          heading: "Battles",
          body: [
            { blockType: "mdStatement", text: "Tap on gold for a critical." },
            {
              blockType: "mdText",
              richText:
                "Fights are turn-based, with a timing ring on every move: land the tap in the gold for a critical hit. A level road from 1 to 8 leads up the tower.",
            },
            { blockType: "mdImage", key: "screens", layout: "single", aspect: "16/10", images: [sweeties.screens] },
          ],
        },
      ],
    },
  },
  {
    slug: "artwand-3d",
    title: "ArtWand 3D",
    subtitle: "A phone and tablet interface for 3D sculpting",
    summary:
      "ArtWand's sibling for 3D: a touch interface for the SculptForge sculpting engine, sharing ArtWand's colour wheel, accent and panels. In progress.",
    featured: true,
    status: "in-progress",
    kind: "app",
    cover: artwand3d.cover,
    tags: ["Android", "C++", "OpenGL ES", "Product design"],
    client: "Personal",
    role: "Product design, Android",
    year: "2026",
    download: apk({
      filename: "ArtWand3D-0.15.4-test.apk",
      size: 74553746,
      version: "0.15.4 test",
      requirements: "Android 9 or later · OpenGL ES 3.2",
      note: "Test build. Your phone's GPU needs OpenGL ES 3.2, which most phones from the last few years have.",
      sha256: "7caeadee2fc36199be57d54dbc15f1fb7246a438573453a8b15df0ed7188fcf3",
    }),
    credits: [
      "Built on [SculptForge](https://github.com/islandmed/SculptForge), GPL-3.0.",
      "Lion renders by SculptForge.",
    ],
    caseStudy: {
      enabled: true,
      content: [
        {
          blockType: "mdSection",
          heading: "Overview",
          body: [
            { blockType: "mdStatement", text: "A desktop sculpting engine, redesigned for touch." },
            {
              blockType: "mdText",
              richText: [
                "SculptForge is an open-source sculpting engine: C++20, SDL3 and Dear ImGui, with 22 brush engines and OpenGL ES 3.2 on Android. Its interface was made for a desktop and a mouse.",
                "ArtWand 3D is my redesign of it for phones and tablets, built as the 3D sibling of ArtWand. It's a work in progress.",
              ],
            },
          ],
        },
        { blockType: "mdSection", section: { spacing: "none" }, body: [wide("lion", artwand3d.lion, "Clay and gold · render: SculptForge")] },
        {
          blockType: "mdSection",
          heading: "Layout",
          body: [
            {
              blockType: "mdFeatures",
              items: [
                { title: "Fixed zones", body: "Parts on the left, tools centred, properties on the right. Nothing floats over the model." },
                { title: "On phones", body: "A top bar, the stage, docked properties and a dock of tools along the bottom." },
                { title: "One family", body: "Same tokens, colour wheel, accent and UI size setting as ArtWand." },
                { title: "Under the hood", body: "The plan: a Jetpack Compose shell over the GL surface, talking to the engine through JNI." },
              ],
            },
          ],
        },
      ],
    },
  },
];
