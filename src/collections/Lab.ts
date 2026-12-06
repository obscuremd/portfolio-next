import type { CollectionConfig } from "payload";
import { authenticated, authenticatedOrPublished } from "@/access";
import { slugField } from "@/fields";
import { revalidateHooks } from "@/hooks/revalidate";
import { previewUrl } from "@/lib/preview";

const platformOptions = [
  { label: "Web", value: "web" },
  { label: "Android", value: "android" },
  { label: "iOS", value: "ios" },
  { label: "Windows", value: "windows" },
  { label: "macOS", value: "mac" },
  { label: "Linux", value: "linux" },
];

/**
 * The Lab: games and apps published for testing. Each entry can be played in
 * the browser (an embedded web build), downloaded (APK, zip, installer) or
 * installed through a store testing track, and collects feedback.
 */
export const Lab: CollectionConfig = {
  slug: "lab",
  labels: { singular: "Lab entry", plural: "Lab" },
  admin: {
    group: "Lab",
    useAsTitle: "title",
    defaultColumns: ["title", "kind", "status", "version", "_status"],
    livePreview: { url: ({ data }) => previewUrl("lab", data?.slug) },
    preview: (doc) => previewUrl("lab", doc?.slug as string),
    description: "Games and apps you want people to test.",
  },
  defaultSort: "-updatedAt",
  access: {
    read: authenticatedOrPublished,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { drafts: { autosave: { interval: 400 } }, maxPerDoc: 20 },
  hooks: revalidateHooks,
  fields: [
    { name: "title", type: "text", required: true },
    slugField(),
    {
      name: "featured",
      type: "checkbox",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Overview",
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "kind",
                  type: "select",
                  required: true,
                  defaultValue: "game",
                  options: [
                    { label: "Game", value: "game" },
                    { label: "App", value: "app" },
                    { label: "Experiment", value: "experiment" },
                  ],
                  admin: { width: "33%" },
                },
                {
                  name: "status",
                  type: "select",
                  required: true,
                  defaultValue: "alpha",
                  options: [
                    { label: "Prototype", value: "prototype" },
                    { label: "Alpha", value: "alpha" },
                    { label: "Beta", value: "beta" },
                    { label: "Released", value: "released" },
                  ],
                  admin: { width: "33%" },
                },
                { name: "version", type: "text", admin: { width: "33%", description: "e.g. 0.4.2" } },
              ],
            },
            { name: "summary", type: "textarea", required: true },
            { name: "platforms", type: "select", hasMany: true, options: platformOptions },
            { name: "engine", type: "text", admin: { description: "Unity, Godot, React Native, Expo…" } },
            {
              type: "row",
              fields: [
                { name: "cover", type: "upload", relationTo: "media", admin: { width: "50%" } },
                { name: "coverVideo", type: "upload", relationTo: "media", admin: { width: "50%" } },
              ],
            },
            { name: "screenshots", type: "upload", relationTo: "media", hasMany: true },
            { name: "description", type: "richText" },
          ],
        },
        {
          label: "Play & download",
          fields: [
            {
              name: "web",
              type: "group",
              label: "Play in the browser",
              fields: [
                {
                  name: "playUrl",
                  type: "text",
                  admin: { description: "URL of a hosted web build (Unity WebGL, Godot HTML5, a PWA…). Loaded in an iframe on click." },
                },
                {
                  type: "row",
                  fields: [
                    {
                      name: "aspect",
                      type: "select",
                      defaultValue: "16/9",
                      options: ["16/9", "4/3", "1/1", "9/16"].map((v) => ({ label: v, value: v })),
                      admin: { width: "50%" },
                    },
                    {
                      name: "controls",
                      type: "text",
                      admin: { width: "50%", description: "e.g. WASD to move, Space to jump" },
                    },
                  ],
                },
              ],
            },
            {
              name: "downloads",
              type: "array",
              labels: { singular: "Download", plural: "Downloads" },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", required: true, admin: { width: "50%" } },
                    {
                      name: "platform",
                      type: "select",
                      options: platformOptions,
                      admin: { width: "50%" },
                    },
                  ],
                },
                {
                  name: "file",
                  type: "upload",
                  relationTo: "builds",
                  admin: { description: "Upload a build, or use an external link below." },
                },
                { name: "url", type: "text", label: "External link (TestFlight, Play testing, itch.io…)" },
              ],
            },
            { name: "sourceUrl", type: "text", label: "Source code URL" },
          ],
        },
        {
          label: "Testing",
          fields: [
            {
              name: "testing",
              type: "group",
              admin: { hideGutter: true },
              fields: [
                {
                  name: "open",
                  type: "checkbox",
                  defaultValue: true,
                  label: "Open for testers",
                },
                { name: "whatToTest", type: "textarea", admin: { description: "One item per line." } },
                { name: "knownIssues", type: "textarea", admin: { description: "One item per line." } },
                {
                  name: "feedbackUrl",
                  type: "text",
                  admin: { description: "Form or issue tracker. Leave empty to use email from Site settings." },
                },
              ],
            },
            {
              name: "changelog",
              type: "array",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "version", type: "text", required: true, admin: { width: "50%" } },
                    { name: "date", type: "date", admin: { width: "50%" } },
                  ],
                },
                { name: "notes", type: "textarea" },
              ],
            },
          ],
        },
      ],
    },
  ],
};
