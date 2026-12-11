import { expect, test } from "@playwright/test";

// Home, About and Contact. Home uses the fixture projects (D27).

test.describe("home", () => {
  test("hero has name, role line and CTAs to projects and contact", async ({ page }) => {
    await page.goto("/de/");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hüseyin Bartu Kara");
    await expect(page.getByRole("link", { name: /Projekte ansehen/ })).toHaveAttribute(
      "href",
      "/de/projects/",
    );
    await expect(page.getByRole("link", { name: "Kontakt aufnehmen" })).toHaveAttribute(
      "href",
      "/de/contact/",
    );
  });

  test("shows 3 projects: featured first by date, then filled up, no draft (D12)", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator("[data-featured] h3")).toHaveText([
      "Sensor Dashboard",
      "STM32 CAN Bus Logger",
      "Habit Tracker App",
    ]);
  });
});

test.describe("about", () => {
  test("renders bio, journey and skill groups", async ({ page }) => {
    await page.goto("/about");

    await expect(page.locator(".prose-content p").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Journey" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "M.Sc. Embedded Systems" })).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 3, name: "Embedded", exact: true }),
    ).toBeVisible();
    await expect(page.locator("[data-fallback-note]")).toHaveCount(0);
  });

  test("Turkish About is translated", async ({ page }) => {
    await page.goto("/tr/about");

    await expect(page.getByRole("heading", { name: "Yolculuk" })).toBeVisible();
    await expect(page.locator("[data-fallback-note]")).toHaveCount(0);
  });
});

test.describe("contact", () => {
  test("lists email, LinkedIn and GitHub", async ({ page }) => {
    await page.goto("/contact");

    const links = page.locator("[data-contact-links] a");
    await expect(links).toHaveCount(3);
    await expect(links.nth(0)).toHaveAttribute("href", "mailto:huseyinbartukara@gmail.com");
    await expect(links.nth(1)).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/huseyinbartukara/",
    );
    await expect(links.nth(2)).toHaveAttribute("href", "https://github.com/huseyinbartukara");
  });

  test("footer repeats the social links on every page", async ({ page }) => {
    await page.goto("/tr/projects");

    const footer = page.getByRole("navigation", { name: "Sosyal bağlantılar" });
    await expect(footer.getByRole("link")).toHaveText(["Email", "LinkedIn", "GitHub"]);
  });
});
