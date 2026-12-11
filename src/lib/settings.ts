import { z } from "astro/zod";

import raw from "../data/settings.json";

// Site-wide settings (social links). Edited in the CMS `settings` collection
// from M4; validated here so a bad value fails the build.
const schema = z.object({
  email: z.email(),
  linkedin: z.url(),
  github: z.url(),
});

export const settings = schema.parse(raw);

/** "https://www.linkedin.com/in/x/" → "linkedin.com/in/x" */
const display = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export const socialLinks = [
  { id: "email", label: "Email", href: `mailto:${settings.email}`, text: settings.email },
  { id: "linkedin", label: "LinkedIn", href: settings.linkedin, text: display(settings.linkedin) },
  { id: "github", label: "GitHub", href: settings.github, text: display(settings.github) },
];
