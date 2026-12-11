import { expect, test } from "@playwright/test";

// Runs against the fixture build (tests/fixtures/projects, D27).

test.describe("projects list", () => {
  test("shows the 3 published fixture projects, newest first, without the draft", async ({
    page,
  }) => {
    await page.goto("/projects");

    const titles = page.locator("[data-category] h2");
    await expect(titles).toHaveText([
      "Sensor Dashboard",
      "Habit Tracker App",
      "STM32 CAN Bus Logger",
    ]);
    await expect(page.getByText("Unfinished Draft Project")).toHaveCount(0);
  });

  test("status is shown as text", async ({ page }) => {
    await page.goto("/projects");

    await expect(page.locator('[data-status="in-progress"]')).toHaveText("In progress");
    await expect(page.locator('[data-status="done"]')).toHaveText("Done");
  });

  test("category filter shows only matching projects and keeps it in the URL", async ({ page }) => {
    await page.goto("/projects");
    const filters = page.getByRole("group", { name: "Filter by category" });
    const visibleCards = page.locator("[data-category]:visible");

    await filters.getByRole("button", { name: "Embedded" }).click();
    await expect(visibleCards).toHaveCount(1);
    await expect(visibleCards.locator("h2")).toHaveText("STM32 CAN Bus Logger");
    await expect(filters.getByRole("button", { name: "Embedded" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page).toHaveURL(/\?category=embedded$/);

    await filters.getByRole("button", { name: "All" }).click();
    await expect(visibleCards).toHaveCount(3);
  });

  test("filter is restored from the URL", async ({ page }) => {
    await page.goto("/de/projects?category=mobile");

    await expect(page.locator("[data-category]:visible")).toHaveCount(1);
    await expect(page.locator("[data-category]:visible h2")).toHaveText("Habit Tracker App");
  });

  test("card links to the localized detail page", async ({ page }) => {
    await page.goto("/de/projects");

    await page.getByRole("link", { name: "STM32 CAN-Bus-Logger" }).click();
    await expect(page).toHaveURL(/\/de\/projects\/stm32-can-logger\/?$/);
  });
});

test.describe("project detail", () => {
  test("renders metadata, highlighted code and links", async ({ page }) => {
    await page.goto("/projects/stm32-can-logger");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("STM32 CAN Bus Logger");
    await expect(page.getByText("HW/SW Codesign")).toBeVisible();
    await expect(page.getByRole("link", { name: /Source code/ })).toHaveAttribute(
      "href",
      "https://github.com/example/stm32-can-logger",
    );
    // Shiki output: a <pre> with colored <span>s.
    const code = page.locator(".prose-content pre.astro-code");
    await expect(code).toContainText("rb_push");
    expect(await code.locator("span[style*='color']").count()).toBeGreaterThan(5);
    await expect(page.locator("[data-fallback-note]")).toHaveCount(0);
  });

  test("gallery opens the lightbox and navigates", async ({ page }) => {
    await page.goto("/projects/stm32-can-logger");

    const thumbs = page.locator("[data-lightbox-index]");
    await expect(thumbs).toHaveCount(3);
    await expect(page.locator("figcaption").first()).toHaveText(
      "Transceiver wiring on the breadboard",
    );

    await thumbs.first().click();
    const dialog = page.locator("dialog[data-lightbox]");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("[data-lightbox-img]")).toHaveAttribute(
      "alt",
      "Wiring of the CAN transceiver",
    );

    await page.keyboard.press("ArrowRight");
    await expect(dialog.locator("[data-lightbox-img]")).toHaveAttribute(
      "alt",
      "Oscilloscope trace of a CAN frame",
    );

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("YouTube loads only after a click, from youtube-nocookie.com", async ({ page }) => {
    // Never actually contact YouTube from tests.
    await page.route(/youtube/, (route) => route.abort());
    await page.goto("/projects/stm32-can-logger");

    await expect(page.locator("iframe")).toHaveCount(0);
    await page.getByRole("button", { name: /Play video/ }).click();
    await expect(page.locator("iframe")).toHaveAttribute(
      "src",
      /^https:\/\/www\.youtube-nocookie\.com\/embed\/aqz-KE-bpKQ/,
    );
  });

  test("German translation is used, with translated caption and no note", async ({ page }) => {
    await page.goto("/de/projects/stm32-can-logger");

    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("STM32 CAN-Bus-Logger");
    await expect(page.locator("figcaption").first()).toHaveText(
      "Verdrahtung des Transceivers auf dem Steckbrett",
    );
    await expect(page.locator("[data-fallback-note]")).toHaveCount(0);
  });

  test("missing translation shows English content with the fallback note", async ({ page }) => {
    await page.goto("/de/projects/react-dashboard");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sensor Dashboard");
    await expect(page.locator("[data-fallback-note]")).toContainText(
      "noch nicht auf Deutsch verfügbar",
    );
  });

  test("translation without a body falls back to the English body with the note", async ({
    page,
  }) => {
    await page.goto("/tr/projects/stm32-can-logger");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("STM32 CAN Bus Kaydedici");
    await expect(page.locator("[data-fallback-note]")).toBeVisible();
    await expect(page.locator(".prose-content")).toContainText("Fixture project for e2e tests.");
  });

  test("language switcher keeps the project slug", async ({ page }) => {
    await page.goto("/de/projects/stm32-can-logger");

    const switcher = page.getByRole("navigation", { name: "Sprache" });
    await expect(switcher.getByRole("link", { name: "Türkçe" })).toHaveAttribute(
      "href",
      "/tr/projects/stm32-can-logger/",
    );
  });

  test("draft project has no page in a production build", async ({ page }) => {
    const response = await page.goto("/projects/wip-draft");
    expect(response?.status()).toBe(404);
  });
});
