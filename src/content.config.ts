import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Real content lives in src/content/projects. e2e tests build against
// tests/fixtures/projects instead (PROJECTS_DIR, docs/decisions.md D27).
const projectsRoot = process.env.PROJECTS_DIR ?? "./src/content/projects";

const SUMMARY_MAX = 160; // every locale (D25)

/**
 * English entries: the full project with every field.
 * File: <root>/en/<slug>.md, the file name is the slug (D16).
 */
const projects = defineCollection({
  loader: glob({ pattern: "*.md", base: `${projectsRoot}/en` }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      summary: z.string().min(1).max(SUMMARY_MAX),
      category: z.enum(["embedded", "web", "mobile"]),
      status: z.enum(["planned", "in-progress", "done"]),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      tags: z.array(z.string()).default([]),
      course: z.string().optional(),
      cover: image(),
      coverAlt: z.string().min(1),
      gallery: z
        .array(
          z.object({
            image: image(),
            alt: z.string().min(1),
            caption: z.string().optional(),
          }),
        )
        .default([]),
      repoUrl: z.url().optional(),
      demoUrl: z.url().optional(),
      youtubeId: z
        .string()
        .regex(/^[\w-]{11}$/, "YouTube video id (11 characters)")
        .optional(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

/**
 * German / Turkish translations: only the translatable fields, all optional
 * except the title. Missing fields fall back to English (D25).
 * File: <root>/<de|tr>/<slug>.md. Other fields (e.g. duplicated by the CMS)
 * are ignored.
 */
const projectTranslations = defineCollection({
  loader: glob({ pattern: "{de,tr}/*.md", base: projectsRoot }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1).max(SUMMARY_MAX).optional(),
    coverAlt: z.string().optional(),
    // Same order as the English gallery; only the text is read.
    gallery: z
      .array(
        z.object({
          alt: z.string().optional(),
          caption: z.string().optional(),
        }),
      )
      .optional(),
  }),
});

/**
 * About page, one file per locale: src/content/about/<en|de|tr>.md.
 * The Markdown body is the bio. DE/TR files are optional (EN fallback).
 */
const about = defineCollection({
  loader: glob({ pattern: "{en,de,tr}.md", base: "./src/content/about" }),
  schema: ({ image }) =>
    z.object({
      headline: z.string().min(1),
      timeline: z
        .array(
          z.object({
            period: z.string().optional(),
            title: z.string().min(1),
            place: z.string().optional(),
            text: z.string().optional(),
          }),
        )
        .default([]),
      skills: z
        .array(
          z.object({
            group: z.string().min(1),
            items: z.array(z.string()).min(1),
          }),
        )
        .default([]),
      // Optional profile photo, About page only (D20).
      photo: image().optional(),
      photoAlt: z.string().optional(),
    }),
});

export const collections = { projects, projectTranslations, about };
