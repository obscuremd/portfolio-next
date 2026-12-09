import { parse as parseYaml } from "yaml";
import {
  type Aspect,
  aspectFrom,
  type ButtonStyle,
  buttonStyleFrom,
  defaultCount,
  type ImageLayout,
  layoutFrom,
  parseAttrs,
  slotId,
  TAGS,
  type TagName,
} from "./syntax";

/**
 * Markdown -> a plain description of the page. Pure: no Payload, no I/O, so it
 * runs anywhere and is easy to test. src/markdown/service.ts turns the result
 * into CMS blocks.
 *
 *   ---                      YAML front matter -> the document's fields
 *   ## Heading {theme=dark}  starts a section
 *   > A big line             statement
 *   ### Card title           feature card; its text runs to the next ###, ##, tag, > or ---
 *   #button [Label](href) style=outline new-tab
 *   #image id=shots layout=carousel count=4 aspect=16/9 caption="…"
 *   #marquee items="Next.js, Node.js, MongoDB"
 *   #block id=… type=…       (pages) keeps a page-builder block in place
 *   anything else            rich text (lists, links, bold, #### headings…)
 *   <!-- comments -->        ignored
 */

export type ParsedBlock =
  | { type: "text"; markdown: string }
  | { type: "statement"; text: string }
  | { type: "features"; items: { title: string; body: string }[] }
  | { type: "button"; label: string; href: string; style: ButtonStyle; newTab: boolean }
  | { type: "image"; key: string; layout: ImageLayout; aspect: Aspect; count: number; caption: string | null }
  | { type: "marquee"; items: string[] };

export type SectionSettings = {
  theme?: "light" | "dark";
  spacing?: "default" | "compact" | "none";
  anchor?: string;
};

export type ParsedSection = {
  kind: "section";
  heading: string | null;
  section: SectionSettings;
  body: ParsedBlock[];
  line: number;
};

export type ParsedBlockRef = { kind: "block"; id: string; blockType: string | null; line: number };

export type ParsedDoc = {
  data: Record<string, unknown>;
  /** From front matter `title`, else the first `# Heading`. */
  title: string | null;
  items: (ParsedSection | ParsedBlockRef)[];
  warnings: string[];
};

const H1 = /^#\s+(.+?)\s*#*\s*$/;
const H2 = /^##(?!#)(?:\s+(.*?))?\s*$/;
const H3 = /^###(?!#)\s+(.+?)\s*#*\s*$/;
const TAG = /^#([A-Za-z][\w-]*)(?:\s+(.*))?$/;
const QUOTE = /^>\s?(.*)$/;
const FENCE = /^\s{0,3}(`{3,}|~{3,})/;
const TRAILING_ATTRS = /^(.*?)\s*\{([^{}]*)\}\s*$/;

function sectionSettings(attrs: Record<string, string | true>, warn: (m: string) => void): SectionSettings {
  const out: SectionSettings = {};
  const theme = attrs.theme;
  if (theme === "dark" || theme === "light") out.theme = theme;
  else if (theme !== undefined) warn(`theme can be light or dark, not "${theme}"`);
  if (attrs.dark === true) out.theme = "dark";
  if (attrs.light === true) out.theme = "light";
  const spacing = attrs.spacing;
  if (spacing === "default" || spacing === "compact" || spacing === "none") out.spacing = spacing;
  else if (spacing !== undefined) warn(`spacing can be default, compact or none, not "${spacing}"`);
  if (typeof attrs.anchor === "string") out.anchor = slotId(attrs.anchor);
  else if (typeof attrs.id === "string") out.anchor = slotId(attrs.id);
  return out;
}

export function parseMarkdown(source: string): ParsedDoc {
  const warnings: string[] = [];
  const lines = source.replace(/^﻿/, "").replace(/\r\n?/g, "\n").split("\n");
  let data: Record<string, unknown> = {};
  let start = 0;

  // Front matter
  if (lines[0]?.trim() === "---") {
    const end = lines.findIndex((l, i) => i > 0 && (l.trim() === "---" || l.trim() === "..."));
    if (end === -1) {
      warnings.push("The front matter opens with --- on line 1 but never closes with another ---.");
    } else {
      try {
        const parsed: unknown = parseYaml(lines.slice(1, end).join("\n"));
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) data = parsed as Record<string, unknown>;
        else if (parsed != null) warnings.push("The front matter should be key: value lines.");
      } catch (e) {
        warnings.push(`The front matter isn't valid YAML: ${(e as Error).message.split("\n")[0]}`);
      }
      start = end + 1;
    }
  }

  const items: ParsedDoc["items"] = [];
  let title: string | null = typeof data.title === "string" && data.title.trim() ? data.title.trim() : null;
  let section: ParsedSection | null = null;
  let text: string[] = [];
  let statement: string[] | null = null;
  let features: Extract<ParsedBlock, { type: "features" }> | null = null;
  let feature: { title: string; body: string[] } | null = null;
  let fence: string | null = null;
  let fenceLine = 0;
  let inComment = false;
  let imageCount = 0;
  const slotIds = new Set<string>();

  const current = (line: number) => {
    if (!section) {
      section = { kind: "section", heading: null, section: {}, body: [], line };
      items.push(section);
    }
    return section;
  };

  const flushText = (line: number) => {
    const md = text.join("\n").replace(/^\s*\n|\n\s*$/g, "");
    text = [];
    if (md.trim()) current(line).body.push({ type: "text", markdown: md.trimEnd() });
  };
  const flushStatement = (line: number) => {
    if (!statement) return;
    const value = statement
      .join("\n")
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
      .filter(Boolean)
      .join("\n\n");
    statement = null;
    if (value) current(line).body.push({ type: "statement", text: value });
  };
  const flushFeature = () => {
    if (feature && features) features.items.push({ title: feature.title, body: feature.body.join("\n").trim() });
    feature = null;
  };
  const endFeatures = () => {
    flushFeature();
    features = null;
  };
  const flushAll = (line: number) => {
    flushStatement(line);
    flushText(line);
    endFeatures();
  };

  const handleTag = (name: TagName, rest: string, line: number) => {
    const at = `#${name} on line ${line}`;
    if (name === "block") {
      const attrs = parseAttrs(rest);
      if (typeof attrs.id !== "string") {
        warnings.push(`${at} has no id, so it was skipped.`);
        return;
      }
      section = null;
      items.push({ kind: "block", id: attrs.id, blockType: typeof attrs.type === "string" ? attrs.type : null, line });
      return;
    }

    if (name === "button") {
      let label: string | undefined;
      let href: string | undefined;
      let attrText = rest;
      const link = rest.match(/^\[([^\]]+)\]\(\s*<?([^)\s>]+)>?\s*\)\s*(.*)$/);
      if (link) [, label, href, attrText] = link;
      const attrs = parseAttrs(attrText);
      if (typeof attrs.label === "string") label = attrs.label;
      const url = attrs.href ?? attrs.url ?? attrs.link;
      if (typeof url === "string") href = url;
      if (!label?.trim() || !href?.trim()) {
        warnings.push(`${at} needs a label and a link, like #button [Visit site](https://example.com). Skipped.`);
        return;
      }
      const styleAttr = attrs.style ?? attrs.variant;
      let style: ButtonStyle = "solid";
      if (typeof styleAttr === "string") {
        const s = buttonStyleFrom(styleAttr);
        if (s) style = s;
        else warnings.push(`${at}: style can be solid, outline or text, not "${styleAttr}". Used solid.`);
      } else {
        for (const [k, v] of Object.entries(attrs)) if (v === true && buttonStyleFrom(k)) style = buttonStyleFrom(k)!;
      }
      const newTab = attrs["new-tab"] === true || attrs.newtab === true || attrs.newtab === "true" || attrs.target === "_blank";
      current(line).body.push({ type: "button", label: label.trim(), href: href.trim(), style, newTab });
      return;
    }

    if (name === "image") {
      const attrs = parseAttrs(rest);
      imageCount += 1;

      let layout: ImageLayout = "single";
      const layoutAttr = attrs.layout ?? attrs.as ?? attrs.type;
      if (typeof layoutAttr === "string") {
        const l = layoutFrom(layoutAttr);
        if (l) layout = l;
        else warnings.push(`${at}: layout can be single, full, row, grid, carousel or scroll, not "${layoutAttr}". Used single.`);
      } else {
        for (const [k, v] of Object.entries(attrs)) if (v === true && layoutFrom(k)) layout = layoutFrom(k)!;
      }

      let key = typeof attrs.id === "string" ? slotId(attrs.id) : typeof attrs.key === "string" ? slotId(attrs.key) : "";
      if (!key) {
        key = `image-${imageCount}`;
        warnings.push(`${at} has no id, so it was named "${key}". Add id="…" to keep its uploads if you move it.`);
      }
      if (slotIds.has(key)) {
        let n = 2;
        while (slotIds.has(`${key}-${n}`)) n += 1;
        warnings.push(`${at}: the id "${key}" is already used, so this one is "${key}-${n}".`);
        key = `${key}-${n}`;
      }
      slotIds.add(key);

      let aspect: Aspect = "auto";
      const aspectAttr = attrs.aspect ?? attrs.ratio;
      if (typeof aspectAttr === "string") {
        const a = aspectFrom(aspectAttr);
        if (a) aspect = a;
        else warnings.push(`${at}: aspect "${aspectAttr}" isn't one of 16/9, 16/10, 21/9, 4/3, 1/1, 4/5, 3/4, 9/16. Used auto.`);
      }

      const countAttr = attrs.count ?? attrs.images;
      let count: number = defaultCount(layout);
      if (typeof countAttr === "string") {
        const n = Number.parseInt(countAttr, 10);
        if (Number.isFinite(n) && n > 0) count = Math.min(n, 24);
        else warnings.push(`${at}: count should be a number. Used ${count}.`);
      }
      if (layout === "single" || layout === "full") count = 1;

      const caption = typeof attrs.caption === "string" && attrs.caption.trim() ? attrs.caption.trim() : null;
      current(line).body.push({ type: "image", key, layout, aspect, count, caption });
      return;
    }

    // marquee
    const attrs = parseAttrs(rest);
    const list = attrs.items ?? attrs.words;
    const words = typeof list === "string" ? list.split(/\s*[,|]\s*/).map((w) => w.trim()).filter(Boolean) : [];
    if (!words.length) {
      warnings.push(`${at} needs items, like #marquee items="Next.js, Node.js". Skipped.`);
      return;
    }
    current(line).body.push({ type: "marquee", items: words });
  };

  for (let i = start; i < lines.length; i++) {
    const n = i + 1;
    let line = lines[i];

    if (fence) {
      if (line.trim().startsWith(fence)) fence = null;
      (feature ? feature.body : text).push(line);
      continue;
    }

    // Strip <!-- comments --> (they may span lines); skip lines that were only comment.
    if (inComment || line.includes("<!--")) {
      let rest = line;
      let kept = "";
      while (rest) {
        if (inComment) {
          const close = rest.indexOf("-->");
          if (close === -1) rest = "";
          else {
            rest = rest.slice(close + 3);
            inComment = false;
          }
        } else {
          const open = rest.indexOf("<!--");
          if (open === -1) {
            kept += rest;
            rest = "";
          } else {
            kept += rest.slice(0, open);
            rest = rest.slice(open + 4);
            inComment = true;
          }
        }
      }
      if (!kept.trim()) continue;
      line = kept;
    }

    const fenceOpen = line.match(FENCE);
    if (fenceOpen) {
      flushStatement(n);
      fence = fenceOpen[1][0].repeat(3);
      fenceLine = n;
      (feature ? feature.body : text).push(line);
      continue;
    }

    const trimmed = line.trim();
    let m: RegExpMatchArray | null;

    if ((m = trimmed.match(H2))) {
      flushAll(n);
      let heading = (m[1] ?? "").replace(/\s+#+$/, "");
      let attrs: Record<string, string | true> = {};
      const withAttrs = heading.match(TRAILING_ATTRS);
      if (withAttrs) {
        heading = withAttrs[1];
        attrs = parseAttrs(withAttrs[2]);
      }
      const settings = sectionSettings(attrs, (msg) => warnings.push(`## on line ${n}: ${msg}.`));
      section = { kind: "section", heading: heading.trim() || null, section: settings, body: [], line: n };
      items.push(section);
      continue;
    }

    if ((m = trimmed.match(H3))) {
      flushStatement(n);
      flushText(n);
      flushFeature();
      if (!features) {
        features = { type: "features", items: [] };
        current(n).body.push(features);
      }
      feature = { title: m[1], body: [] };
      continue;
    }

    if ((m = trimmed.match(H1))) {
      flushAll(n);
      if (!title) title = m[1];
      else warnings.push(`The # heading on line ${n} was ignored: the title comes from the front matter.`);
      continue;
    }

    if ((m = trimmed.match(TAG))) {
      const name = m[1].toLowerCase();
      if ((TAGS as readonly string[]).includes(name)) {
        flushAll(n);
        handleTag(name as TagName, m[2] ?? "", n);
        continue;
      }
      if (/=/.test(m[2] ?? "")) {
        warnings.push(`#${m[1]} on line ${n} isn't a known tag (#button, #image, #marquee), so it was kept as text.`);
      }
    }

    if ((m = trimmed.match(QUOTE))) {
      if (!statement) {
        flushText(n);
        endFeatures();
        statement = [];
      }
      statement.push(m[1]);
      continue;
    }

    // A --- rule ends a run of feature cards, so plain text can follow them.
    if (feature && /^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      endFeatures();
      continue;
    }

    if (statement) flushStatement(n);
    (feature ? feature.body : text).push(line);
  }

  if (fence) warnings.push(`The code block opened on line ${fenceLine} never closes.`);
  flushAll(lines.length);

  return { data, title, items, warnings };
}
