import { getCollection, type CollectionEntry } from "astro:content";

import { defaultLocale, type Locale } from "../i18n/ui";

type ProjectEntry = CollectionEntry<"projects">;
type TranslationEntry = CollectionEntry<"projectTranslations">;
export type ProjectData = ProjectEntry["data"];

export interface LocalizedProject {
  /** One slug for all locales (D16). */
  slug: string;
  /** English data with translated text merged in where available. */
  data: ProjectData;
  /** Entry whose Markdown body is shown (translation, or English fallback). */
  bodyEntry: ProjectEntry | TranslationEntry;
  /** True when the page shows English text in a DE/TR page (fallback note). */
  isFallback: boolean;
}

/**
 * Drafts are visible in `astro dev` and Netlify deploy previews / branch
 * deploys, never in production (D26). Netlify sets CONTEXT at build time.
 */
export function includeDrafts(): boolean {
  const context = process.env.CONTEXT ?? "";
  return import.meta.env.DEV || context === "deploy-preview" || context === "branch-deploy";
}

function localize(entry: ProjectEntry, translation?: TranslationEntry): LocalizedProject {
  if (!translation) {
    return { slug: entry.id, data: entry.data, bodyEntry: entry, isFallback: false };
  }

  const t = translation.data;
  const hasBody = Boolean(translation.body?.trim());
  const data: ProjectData = {
    ...entry.data,
    title: t.title,
    summary: t.summary ?? entry.data.summary,
    coverAlt: t.coverAlt || entry.data.coverAlt,
    gallery: entry.data.gallery.map((item, i) => ({
      ...item,
      alt: t.gallery?.[i]?.alt || item.alt,
      caption: t.gallery?.[i]?.caption || item.caption,
    })),
  };

  return {
    slug: entry.id,
    data,
    bodyEntry: hasBody ? translation : entry,
    isFallback: !hasBody,
  };
}

/** Newest first: by `updated`, else `date`. */
function byNewest(a: LocalizedProject, b: LocalizedProject): number {
  const time = (p: LocalizedProject) => (p.data.updated ?? p.data.date).getTime();
  return time(b) - time(a);
}

/** All visible projects for a locale, with EN fallback for missing translations. */
export async function getProjects(locale: Locale): Promise<LocalizedProject[]> {
  const drafts = includeDrafts();
  const entries = await getCollection("projects", ({ data }) => drafts || !data.draft);

  const translations =
    locale === defaultLocale
      ? new Map<string, TranslationEntry>()
      : new Map(
          (await getCollection("projectTranslations", ({ id }) => id.startsWith(`${locale}/`))).map(
            (entry) => [entry.id.slice(locale.length + 1), entry],
          ),
        );

  return entries
    .map((entry) => {
      const localized = localize(entry, translations.get(entry.id));
      // A DE/TR page without any translation file also shows the note.
      if (locale !== defaultLocale && !translations.has(entry.id)) {
        localized.isFallback = true;
      }
      return localized;
    })
    .sort(byNewest);
}

/** getStaticPaths() for the project detail route of one locale. */
export async function getProjectPaths(locale: Locale) {
  return (await getProjects(locale)).map((project) => ({
    params: { slug: project.slug },
    props: { project },
  }));
}

/**
 * Home page selection (D12): up to 3 projects, featured first, newest `date`
 * first, filled up with the newest non-featured ones. Drafts never appear.
 */
export async function getFeaturedProjects(locale: Locale, count = 3): Promise<LocalizedProject[]> {
  const byDate = (a: LocalizedProject, b: LocalizedProject) =>
    b.data.date.getTime() - a.data.date.getTime();
  const published = (await getProjects(locale)).filter((p) => !p.data.draft).sort(byDate);
  const featured = published.filter((p) => p.data.featured);
  const others = published.filter((p) => !p.data.featured);
  return [...featured, ...others].slice(0, count);
}
