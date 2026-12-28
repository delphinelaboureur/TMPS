import { readdirSync } from "node:fs";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "zod";

/*
  Content collections for the lab site (Astro 6 Content Layer API).

  Content lives in src/content/<collection>/*.md so a CMS (Sveltia/Decap) can
  layer on later with no schema change.
*/

// People — bio lives in the markdown body (use render()).
const people = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/people" }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      status: z.enum(["current", "alumni"]),
      group: z.enum([
        "Faculty",
        "Project Office",
        "PhD Students",
        "Collaborative PhD Students",
        "Alumni",
      ]),
      role: z.string(),
      title: z.string().optional(),
      headshot: image().optional(),
      links: z
        .object({
          email: z.email().optional(),
          twitter: z.url().optional(),
          scholar: z.url().optional(),
          orcid: z.url().optional(),
          linkedin: z.url().optional(),
          website: z.url().optional(),
        })
        .default({}),
      order: z.number().default(0),
      featured: z.boolean().default(false),
    }),
});

// Tags a publication may use in `areas`: every research topic (one per file in
// src/content/research/, tag = filename) plus the publication types.
const areaTags = [
  ...readdirSync("./src/content/research")
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.replace(/\.md$/, "")),
  "review",
  "letter",
];

// Publications — frontmatter only (any markdown body is optional notes).
const publications = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/publications" }),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()),
    year: z.number(),
    journal: z.string().optional(),
    doi: z.string().optional(),
    pmid: z.string().optional(),
    pmcid: z.string().optional(),
    url: z.url().optional(),
    scholarUrl: z.url().optional(),
    citations: z.number().optional(),
    isMenteePaper: z.boolean().default(false),
    menteeFirstAuthor: z.boolean().default(false),
    // The lab PI is first or last (senior) author.
    piFirstOrSenior: z.boolean().default(false),
    featured: z.boolean().default(false),
    openAccess: z.boolean().default(false),
    // Research tags — topic AREAS (drive the Research page) plus cross-cutting
    // facets. One field; a paper may carry several.
    areas: z.array(z.enum(areaTags)).default([]),
  }),
});

// Research topics — drive the Research page + homepage cards. The filename
// (slug) is the tag publications use in `areas`. Lowercase with hyphens.
const research = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/research" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      blurb: z.string(),
      // One or more photos for the Research page (a single photo is a
      // one-item list). Each file name must be unique in the frontmatter, so
      // several photos need this array — repeating `photo:`/`photoCaption:`
      // keys would silently keep only the last pair.
      gallery: z
        .array(
          z.object({
            photo: image(),
            caption: z.string().optional(),
          }),
        )
        .default([]),
      link: z
        .object({
          label: z.string(),
          url: z.url(),
        })
        .optional(),
      order: z.number().default(0),
    }),
});

// Lab Life — photo gallery.
const labLife = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/lab-life" }),
  schema: ({ image }) =>
    z.object({
      image: image(),
      caption: z.string(),
      date: z.coerce.date(),
      people: z.array(z.string()).optional(),
      featured: z.boolean().default(false),
    }),
});

// Contact details — a single entry (src/content/contact/contact.md).
const contact = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/contact" }),
  schema: ({ image }) =>
    z.object({
      address: z.array(z.string()),
      email: z.email(),
      phone: z.string().optional(),
      mapQuery: z.string(),
      photo: image().optional(),
      photoCaption: z.string().optional(),
      links: z
        .object({
          website: z.url().optional(),
          scholar: z.url().optional(),
          linkedin: z.url().optional(),
          twitter: z.url().optional(),
          github: z.url().optional(),
        })
        .default({}),
    }),
});

// Alumni — a plain name/year/LinkedIn list (no headshot, no profile page),
// grouped by group on the People page.
const alumni = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/alumni" }),
  schema: z.object({
    name: z.string(),
    group: z.enum(["PhD", "RM", "Staff"]),
    // A single graduation year ("2024") or a year range ("2021-2025").
    year: z.string(),
    linkedin: z.url().optional(),
    order: z.number().default(0),
  }),
});

export const collections = { people, publications, research, labLife, contact, alumni };
