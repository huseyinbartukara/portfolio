import { getRelativeLocaleUrl } from "astro:i18n";

import { defaultLocale, locales, ui, type Locale, type UIKey } from "./ui";

export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale);
}

/** Normalizes `Astro.currentLocale` to a supported locale. */
export function getLocale(currentLocale: string | undefined): Locale {
  return isLocale(currentLocale) ? currentLocale : defaultLocale;
}

export function useTranslations(locale: Locale) {
  return (key: UIKey): string => ui[locale][key];
}

/** Removes the locale prefix: `/de/about` → `/about`, `/de` → `/`. */
export function stripLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  if (isLocale(first) && first !== defaultLocale) {
    return `/${rest.join("/")}`;
  }
  return pathname || "/";
}

/** Builds a locale-aware URL for a locale-neutral path such as `/about`. */
export function localizePath(locale: Locale, path: string): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return getRelativeLocaleUrl(locale, clean);
}
