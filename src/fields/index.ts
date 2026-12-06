import type { Field, GroupField, TextField } from "payload";

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** URL slug that fills itself from `title` when left empty. */
export const slugField = (from = "title"): TextField => ({
  name: "slug",
  type: "text",
  index: true,
  unique: true,
  required: true,
  admin: {
    position: "sidebar",
    description: `Used in the URL. Leave empty to generate it from the ${from}.`,
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === "string" && value.length > 0) return slugify(value);
        const source = data?.[from];
        return typeof source === "string" ? slugify(source) : value;
      },
    ],
  },
});

/** A label + href pair. href can be internal (/work), external (https://) or mailto:. */
export const linkField = (name: string, label?: string): GroupField => ({
  name,
  label: label ?? name,
  type: "group",
  admin: { hideGutter: true },
  fields: [
    {
      type: "row",
      fields: [
        { name: "label", type: "text", admin: { width: "50%" } },
        {
          name: "href",
          type: "text",
          admin: { width: "50%", description: "/work, https://…, mailto:…, or #anchor" },
        },
      ],
    },
  ],
});

/** Shared per-block presentation settings: the "builder" controls every block gets. */
export const sectionSettings: Field = {
  name: "section",
  type: "group",
  label: "Section settings",
  admin: { hideGutter: true },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "theme",
          type: "select",
          defaultValue: "light",
          options: [
            { label: "Light (paper)", value: "light" },
            { label: "Dark (ink)", value: "dark" },
          ],
          admin: { width: "33%" },
        },
        {
          name: "spacing",
          type: "select",
          defaultValue: "default",
          options: [
            { label: "Default", value: "default" },
            { label: "Compact", value: "compact" },
            { label: "None", value: "none" },
          ],
          admin: { width: "33%" },
        },
        {
          name: "anchor",
          type: "text",
          admin: { width: "33%", description: "Optional id, for #links" },
        },
      ],
    },
  ],
};

/** Mono "( LABEL )" eyebrow shown above most section headings. */
export const eyebrowField: TextField = {
  name: "eyebrow",
  type: "text",
  admin: { description: "Small mono label shown as ( LABEL )." },
};
