import type { Locale } from "../i18n/ui";

const intlLocale: Record<Locale, string> = { en: "en-GB", de: "de-DE", tr: "tr-TR" };

/** "Mar 2026" / "März 2026" / "Mar 2026" — project dates are month precision. */
export function formatMonth(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    year: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}
