import { expect, test } from "@playwright/test";

// CV per locale (SPEC §2, DoD #4). Files and paths: public/cv, src/data/settings.json.

const cases = [
  { home: "/", contact: "/contact", lang: "en", text: "Download CV" },
  { home: "/de/", contact: "/de/contact", lang: "de", text: "Lebenslauf herunterladen" },
  { home: "/tr/", contact: "/tr/contact", lang: "tr", text: "CV'yi indir" },
];

for (const { home, contact, lang, text } of cases) {
  test(`CV link on ${home} and ${contact} points to the ${lang} PDF`, async ({ page, request }) => {
    for (const path of [home, contact]) {
      await page.goto(path);
      const link = page.locator("main [data-cv-link]");

      await expect(link).toHaveCount(1);
      await expect(link).toContainText(text);
      await expect(link).toHaveAttribute("href", `/cv/cv-${lang}.pdf`);
      await expect(link).toHaveAttribute("hreflang", lang);
      await expect(link).toHaveAttribute(
        "download",
        `Huseyin-Bartu-Kara-CV-${lang.toUpperCase()}.pdf`,
      );
    }

    const response = await request.get(`/cv/cv-${lang}.pdf`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/pdf");
  });
}
