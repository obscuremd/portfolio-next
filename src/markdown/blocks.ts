import type { Block } from "payload";
import { sectionSettings } from "@/fields";
import { ASPECTS, BUTTON_STYLES, IMAGE_LAYOUTS } from "./syntax";

/**
 * The blocks a markdown file turns into. Each markdown element is stored as
 * its own typed block, so the CMS can edit it like any other content:
 *
 *   ## Heading {theme=dark}  -> mdSection (the heading becomes its label)
 *   plain markdown           -> mdText (rich text)
 *   > Big line               -> mdStatement
 *   ### Title + text         -> mdFeatures (one card per ###)
 *   #button [Label](href)    -> mdButton
 *   #image id=… layout=…     -> mdImage (an upload slot, filled in the CMS)
 *   #marquee items="A, B"    -> mdMarquee
 *
 * src/markdown/syntax.ts is the single source of the option lists below.
 */

const opt = <T extends readonly { value: string; label: string }[]>(list: T) =>
  list.map(({ value, label }) => ({ value, label }));

export const MdTextBlock: Block = {
  slug: "mdText",
  interfaceName: "MdTextBlock",
  labels: { singular: "Text", plural: "Text" },
  fields: [{ name: "richText", type: "richText" }],
};

export const MdStatementBlock: Block = {
  slug: "mdStatement",
  interfaceName: "MdStatementBlock",
  labels: { singular: "Statement", plural: "Statements" },
  fields: [
    {
      name: "text",
      type: "textarea",
      required: true,
      admin: { description: "One large line. In markdown: a line starting with >." },
    },
  ],
};

export const MdButtonBlock: Block = {
  slug: "mdButton",
  interfaceName: "MdButtonBlock",
  labels: { singular: "Button", plural: "Buttons" },
  fields: [
    {
      type: "row",
      fields: [
        { name: "label", type: "text", required: true, admin: { width: "50%" } },
        {
          name: "href",
          type: "text",
          required: true,
          admin: { width: "50%", description: "/work, https://…, mailto:… or #anchor" },
        },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "style", type: "select", defaultValue: "solid", options: opt(BUTTON_STYLES), admin: { width: "50%" } },
        { name: "newTab", type: "checkbox", defaultValue: false, admin: { width: "50%" } },
      ],
    },
  ],
};

export const MdImageBlock: Block = {
  slug: "mdImage",
  interfaceName: "MdImageBlock",
  labels: { singular: "Image slot", plural: "Image slots" },
  admin: { components: { Label: "/components/admin/image-slot-label#ImageSlotLabel" } },
  fields: [
    {
      name: "images",
      type: "upload",
      relationTo: "media",
      hasMany: true,
      admin: { description: "Upload the images for this slot. Re-uploading the .md keeps them (matched by id)." },
    },
    {
      type: "row",
      fields: [
        {
          name: "key",
          label: "Slot id",
          type: "text",
          required: true,
          admin: { width: "34%", description: 'Matches id="…" on the #image line.' },
        },
        { name: "layout", type: "select", defaultValue: "single", options: opt(IMAGE_LAYOUTS), admin: { width: "33%" } },
        { name: "aspect", type: "select", defaultValue: "auto", options: opt(ASPECTS), admin: { width: "33%" } },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "count",
          type: "number",
          min: 1,
          defaultValue: 1,
          admin: { width: "34%", description: "How many images the layout expects." },
        },
        { name: "caption", type: "text", admin: { width: "66%" } },
      ],
    },
  ],
};

export const MdFeaturesBlock: Block = {
  slug: "mdFeatures",
  interfaceName: "MdFeaturesBlock",
  labels: { singular: "Feature cards", plural: "Feature cards" },
  fields: [
    {
      name: "items",
      type: "array",
      labels: { singular: "Card", plural: "Cards" },
      fields: [
        { name: "title", type: "text", required: true },
        { name: "body", type: "textarea" },
      ],
    },
  ],
};

export const MdMarqueeBlock: Block = {
  slug: "mdMarquee",
  interfaceName: "MdMarqueeBlock",
  labels: { singular: "Marquee", plural: "Marquees" },
  fields: [{ name: "items", type: "text", hasMany: true, admin: { description: "Words that scroll past." } }],
};

export const mdBodyBlocks = [
  MdTextBlock,
  MdStatementBlock,
  MdFeaturesBlock,
  MdButtonBlock,
  MdImageBlock,
  MdMarqueeBlock,
];

/** A "## Heading" and everything under it. Pages and case studies are lists of these. */
export const MdSectionBlock: Block = {
  slug: "mdSection",
  interfaceName: "MdSectionBlock",
  labels: { singular: "Markdown section", plural: "Markdown sections" },
  fields: [
    {
      name: "heading",
      type: "text",
      admin: { description: "From the ## line. Shown as the section's ( LABEL ). Optional." },
    },
    { name: "body", type: "blocks", blocks: mdBodyBlocks },
    sectionSettings,
  ],
};
