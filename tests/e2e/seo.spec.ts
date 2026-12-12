import { expect, test } from "@playwright/test";

// Runs against the fixture build (tests/fixtures/projects, D27). SEO setup: D31.

const SITE = "https://portfolio-54jo.netlify.app";

test("robots.txt allows crawling, hides /admin/ and links the sitemap", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);

  const body = await response.text();
  expect(body).toContain("User-agent: *");
  expect(body).toContain("Disallow: /admin/");
  expect(body).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
});

test("sitemap lists localized pages with hreflang, without 404 pages or drafts", async ({
  request,
}) => {
  const index = await request.get("/sitemap-index.xml");
  expect(index.status()).toBe(200);
  expect(await index.text()).toContain(`${SITE}/sitemap-0.xml`);

  const sitemap = await (await request.get("/sitemap-0.xml")).text();
  for (const path of ["/", "/de/about/", "/tr/projects/stm32-can-logger/"]) {
    expect(sitemap).toContain(`<loc>${SITE}${path}</loc>`);
  }
  expect(sitemap).toContain(`hreflang="de" href="${SITE}/de/about/"`);
  expect(sitemap).not.toContain("/404/");
  expect(sitemap).not.toContain("wip-draft");
});

test("pages have canonical and hreflang links on the production domain", async ({ page }) => {
  await page.goto("/de/about");

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE}/de/about/`);
  const alternate = (lang: string) => page.locator(`link[rel="alternate"][hreflang="${lang}"]`);
  await expect(alternate("en")).toHaveAttribute("href", `${SITE}/about/`);
  await expect(alternate("de")).toHaveAttribute("href", `${SITE}/de/about/`);
  await expect(alternate("tr")).toHaveAttribute("href", `${SITE}/tr/about/`);
  await expect(alternate("x-default")).toHaveAttribute("href", `${SITE}/about/`);
});

test("pages have Open Graph tags in the page locale", async ({ page }) => {
  await page.goto("/tr/contact");

  const og = (property: string) => page.locator(`meta[property="${property}"]`);
  await expect(og("og:title")).toHaveAttribute("content", await page.title());
  await expect(og("og:url")).toHaveAttribute("content", `${SITE}/tr/contact/`);
  await expect(og("og:locale")).toHaveAttribute("content", "tr_TR");
  await expect(og("og:type")).toHaveAttribute("content", "website");
});

test("project pages use the cover as og:image", async ({ page, request }) => {
  await page.goto("/projects/stm32-can-logger");

  const og = (property: string) => page.locator(`meta[property="${property}"]`);
  await expect(og("og:type")).toHaveAttribute("content", "article");
  await expect(og("og:image:alt")).toHaveAttribute(
    "content",
    "STM32 board connected to a CAN transceiver",
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );

  const image = await og("og:image").getAttribute("content");
  expect(image).toMatch(new RegExp(`^${SITE}/_astro/.+\\.jpg$`));
  // The file is served by the build under test, not the production site.
  const response = await request.get(new URL(image!).pathname);
  expect(response.status()).toBe(200);
});

test("404 page is noindex and has no canonical link", async ({ page }) => {
  await page.goto("/404");

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});
