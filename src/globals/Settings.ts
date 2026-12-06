import type { GlobalConfig } from "payload";
import { anyone, authenticated } from "@/access";
import { revalidateGlobal } from "@/hooks/revalidate";

export const Settings: GlobalConfig = {
  slug: "settings",
  label: "Site settings",
  admin: { group: "Site" },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Identity",
          fields: [
            {
              type: "row",
              fields: [
                { name: "name", type: "text", required: true, admin: { width: "50%", description: "Full name" } },
                { name: "shortName", type: "text", required: true, admin: { width: "30%" } },
                { name: "firstName", type: "text", admin: { width: "20%" } },
              ],
            },
            {
              type: "row",
              fields: [
                { name: "role", type: "text", admin: { width: "50%", description: "e.g. Design Engineer" } },
                { name: "title", type: "text", admin: { width: "50%", description: "e.g. FullStack JavaScript Developer" } },
              ],
            },
            { name: "intro", type: "textarea" },
            { name: "bio", type: "textarea" },
            { name: "portrait", type: "upload", relationTo: "media" },
            { name: "metaDescription", type: "textarea" },
            { name: "ogImage", type: "upload", relationTo: "media" },
          ],
        },
        {
          label: "Contact",
          fields: [
            {
              type: "row",
              fields: [
                { name: "email", type: "email", required: true, admin: { width: "50%" } },
                { name: "scheduleCallUrl", type: "text", admin: { width: "50%" } },
              ],
            },
            {
              type: "row",
              fields: [
                { name: "location", type: "text", admin: { width: "40%" } },
                {
                  name: "timezone",
                  type: "text",
                  defaultValue: "Africa/Lagos",
                  admin: { width: "30%", description: "IANA name, drives the live clock" },
                },
                { name: "availability", type: "text", defaultValue: "Available worldwide", admin: { width: "30%" } },
              ],
            },
            { name: "languages", type: "text", hasMany: true },
            { name: "resume", type: "upload", relationTo: "builds", admin: { description: "PDF résumé" } },
            {
              name: "socials",
              type: "array",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", required: true, admin: { width: "40%" } },
                    { name: "url", type: "text", required: true, admin: { width: "60%" } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Navigation",
          fields: [
            {
              name: "nav",
              type: "array",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", required: true, admin: { width: "50%" } },
                    { name: "href", type: "text", required: true, admin: { width: "50%" } },
                  ],
                },
              ],
            },
            { name: "navCtaLabel", type: "text", defaultValue: "Let's talk" },
            {
              name: "preloader",
              type: "checkbox",
              defaultValue: true,
              label: "Show the intro preloader (once per visit)",
            },
          ],
        },
        {
          label: "Background",
          description: "Shared by the about bento, the about page and the experience table.",
          fields: [
            {
              name: "studies",
              type: "array",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "school", type: "text", required: true, admin: { width: "50%" } },
                    { name: "detail", type: "text", admin: { width: "50%" } },
                  ],
                },
              ],
            },
            {
              name: "skills",
              type: "array",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "title", type: "text", required: true, admin: { width: "50%" } },
                    { name: "tool", type: "text", admin: { width: "50%" } },
                  ],
                },
                { name: "body", type: "textarea" },
              ],
            },
            { name: "toolbox", type: "text", hasMany: true },
          ],
        },
        {
          label: "Footer",
          fields: [
            { name: "footerMedia", type: "upload", relationTo: "media", admin: { description: "Full-bleed image or loop behind the footer." } },
            { name: "footerNote", type: "text" },
          ],
        },
      ],
    },
  ],
};
