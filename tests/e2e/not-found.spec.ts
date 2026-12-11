import { expect, test } from "@playwright/test";

test("unknown path returns 404 with the not-found page", async ({ page }) => {
  const response = await page.goto("/does-not-exist");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
});

// Netlify serves these for missing /de/* and /tr/* paths (netlify.toml);
// the local preview only knows the root 404, so the pages are checked directly.
const localized = [
  { path: "/de/404/", lang: "de", heading: "Seite nicht gefunden", home: "/de/" },
  { path: "/tr/404/", lang: "tr", heading: "Sayfa bulunamadı", home: "/tr/" },
];

for (const { path, lang, heading, home } of localized) {
  test(`${lang} 404 page is localized and links home`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.locator("main a")).toHaveAttribute("href", home);
  });
}

test("language switcher on a 404 page links to locale homes", async ({ page }) => {
  await page.goto("/de/404/");

  const switcher = page.getByRole("navigation", { name: "Sprache" });
  await expect(switcher.getByRole("link", { name: "English" })).toHaveAttribute("href", "/");
  await expect(switcher.getByRole("link", { name: "Türkçe" })).toHaveAttribute("href", "/tr/");
});
