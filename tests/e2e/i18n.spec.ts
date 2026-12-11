import { expect, test } from "@playwright/test";

const homes = [
  { path: "/", lang: "en" },
  { path: "/de/", lang: "de" },
  { path: "/tr/", lang: "tr" },
];

for (const { path, lang } of homes) {
  test(`${path} returns 200 with lang="${lang}"`, async ({ page }) => {
    const response = await page.goto(path);

    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
  });
}

test("language switcher keeps the current path", async ({ page }) => {
  await page.goto("/de/about");

  const switcher = page.getByRole("navigation", { name: "Sprache" });
  await expect(switcher.getByRole("link", { name: "English" })).toHaveAttribute("href", "/about/");
  await expect(switcher.getByRole("link", { name: "Türkçe" })).toHaveAttribute(
    "href",
    "/tr/about/",
  );

  await switcher.getByRole("link", { name: "Türkçe" }).click();
  await expect(page).toHaveURL(/\/tr\/about\/?$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hakkımda");
});

test("navigation links stay in the current locale", async ({ page }) => {
  await page.goto("/tr/");

  const projectsLink = page.locator('a[href="/tr/projects/"]').first();
  await expect(projectsLink).toHaveCount(1);
});
