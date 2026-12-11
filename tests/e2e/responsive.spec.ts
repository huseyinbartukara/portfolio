import { expect, test } from "@playwright/test";

// SPEC §6 (M2): no horizontal scroll at 360 / 768 / 1280 px on any page.
const widths = [360, 768, 1280];
const paths = [
  "/",
  "/projects",
  "/projects/stm32-can-logger",
  "/de/projects/react-dashboard",
  "/about",
  "/contact",
  "/de/",
  "/tr/about",
  "/de/404/",
];

test.describe("responsive layout", () => {
  // Widths are set explicitly, so one browser project is enough.
  test.skip(({ isMobile }) => isMobile, "covered by the explicit widths");

  for (const width of widths) {
    test(`no horizontal scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });

      for (const path of paths) {
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }
    });
  }

  test("mobile menu opens and shows navigation at 360px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");

    await page.getByText("Menu", { exact: true }).click();
    await expect(page.locator("details nav").getByRole("link", { name: "About" })).toBeVisible();
  });
});
