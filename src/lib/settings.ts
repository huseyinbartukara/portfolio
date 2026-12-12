import { existsSync } from "node:fs";
import { join } from "node:path";

import { z } from "astro/zod";

import raw from "../data/settings.json";
import type { Locale } from "../i18n/ui";

/** A PDF under public/, referenced by its site path, e.g. "/cv/cv-en.pdf". */
const publicPdf = z
  .string()
  .regex(/^\/.+\.pdf$/i, "Must be a site path to a PDF, e.g. /cv/cv-en.pdf")
  .refine((path) => existsSync(join(process.cwd(), "public", path)), {
    message: "File not found under public/",
  });

// Site-wide settings (social links, CV files). Edited in the CMS `settings`
// collection; validated here so a bad value fails the build.
const schema = z.object({
  email: z.email(),
  linkedin: z.url(),
  github: z.url(),
  // One PDF per locale; English is required and is the fallback (SPEC §2).
  cv: z.object({
    en: publicPdf,
    de: publicPdf.optional(),
    tr: publicPdf.optional(),
  }),
});

export const settings = schema.parse(raw);

/** "https://www.linkedin.com/in/x/" → "linkedin.com/in/x" */
const display = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export const socialLinks = [
  { id: "email", label: "Email", href: `mailto:${settings.email}`, text: settings.email },
  { id: "linkedin", label: "LinkedIn", href: settings.linkedin, text: display(settings.linkedin) },
  { id: "github", label: "GitHub", href: settings.github, text: display(settings.github) },
];

/** CV of the locale, or the English one when that locale has none. */
export function getCv(locale: Locale): { href: string; isFallback: boolean } {
  const own = settings.cv[locale];
  return own ? { href: own, isFallback: false } : { href: settings.cv.en, isFallback: true };
}
