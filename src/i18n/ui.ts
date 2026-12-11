// UI strings for all locales. English is the source of truth for the keys:
// a missing key in another locale is a type error caught by `astro check`.

export const locales = ["en", "de", "tr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const languageNames: Record<Locale, string> = {
  en: "English",
  de: "Deutsch",
  tr: "Türkçe",
};

const en = {
  "site.title": "Hüseyin Bartu Kara — Portfolio",
  "site.description": "Portfolio of Hüseyin Bartu Kara — embedded systems and web/mobile projects.",
  "nav.label": "Main",
  "nav.home": "Home",
  "nav.projects": "Projects",
  "nav.about": "About",
  "nav.contact": "Contact",
  "nav.menu": "Menu",
  "nav.close": "Close",
  "lang.label": "Language",
  "footer.builtWith": "built with Astro",
  "home.tagline": "Embedded systems & web/mobile developer.",
  "common.comingSoon": "Coming soon.",
  "notFound.title": "Page not found",
  "notFound.text": "This page does not exist or has moved.",
  "notFound.back": "Back to home",
} as const;

export type UIKey = keyof typeof en;

export const ui: Record<Locale, Record<UIKey, string>> = {
  en,
  de: {
    "site.title": "Hüseyin Bartu Kara — Portfolio",
    "site.description":
      "Portfolio von Hüseyin Bartu Kara — Projekte zu Embedded Systems und Web/Mobile.",
    "nav.label": "Hauptnavigation",
    "nav.home": "Start",
    "nav.projects": "Projekte",
    "nav.about": "Über mich",
    "nav.contact": "Kontakt",
    "nav.menu": "Menü",
    "nav.close": "Schließen",
    "lang.label": "Sprache",
    "footer.builtWith": "gebaut mit Astro",
    "home.tagline": "Embedded Systems & Web-/Mobile-Entwickler.",
    "common.comingSoon": "Demnächst verfügbar.",
    "notFound.title": "Seite nicht gefunden",
    "notFound.text": "Diese Seite existiert nicht oder wurde verschoben.",
    "notFound.back": "Zur Startseite",
  },
  tr: {
    "site.title": "Hüseyin Bartu Kara — Portfolyo",
    "site.description":
      "Hüseyin Bartu Kara'nın portfolyosu — gömülü sistemler ve web/mobil projeler.",
    "nav.label": "Ana menü",
    "nav.home": "Ana sayfa",
    "nav.projects": "Projeler",
    "nav.about": "Hakkımda",
    "nav.contact": "İletişim",
    "nav.menu": "Menü",
    "nav.close": "Kapat",
    "lang.label": "Dil",
    "footer.builtWith": "Astro ile yapıldı",
    "home.tagline": "Gömülü sistemler & web/mobil geliştirici.",
    "common.comingSoon": "Yakında.",
    "notFound.title": "Sayfa bulunamadı",
    "notFound.text": "Bu sayfa mevcut değil ya da taşınmış.",
    "notFound.back": "Ana sayfaya dön",
  },
};
