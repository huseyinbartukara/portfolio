import type { APIRoute } from "astro";

// Built as /robots.txt. The sitemap URL comes from `site` (D31).
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL("sitemap-index.xml", site).href;
  const body = ["User-agent: *", "Disallow: /admin/", "", `Sitemap: ${sitemap}`, ""].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
