# SPEC — Portfolio v2 (huseyinbartukara)

Status: draft v0.1 (2026-12-08). Source of truth once the repo exists: `SPEC.md` + `docs/decisions.md` in the repo.

## 1. Goal & audience

- **Goal:** A fast, mobile-first, trilingual portfolio that represents Hüseyin Bartu Kara for embedded/automotive **Werkstudent** and junior roles in Germany. It shows 3 years of web/mobile work and the ongoing transition to embedded systems (M.Sc. Embedded Systems, TU Chemnitz).
- **Audience:** Recruiters and engineers at automotive/embedded companies (skim in < 60 s, often on mobile), plus TU Chemnitz contacts.
- **Owner workflow:** New projects are added from a web admin panel (`/admin`), without touching code. Each save commits to the repo and triggers a redeploy.

## 2. Scope

### MVP

- **Pages** (each in EN / DE / TR):
  - Home: hero (name, role line, short pitch), featured projects (3), CTA buttons (Projects, CV, Contact).
  - About: short bio, journey timeline (web/mobile developer → M.Sc. Embedded), skills grouped (Embedded / Web & Mobile / Tools), optional profile photo.
  - Projects list: cards with cover image, title, short summary, tags, status; filter by category (Embedded / Web / Mobile / All).
  - Project detail: title, summary, cover, metadata (category, status, date, tech tags, related TU course), rich body (Markdown/MDX) with syntax-highlighted code blocks, photo gallery with lightbox, repo link (GitHub or GitLab), optional live demo link, optional YouTube embed.
  - Contact: email, LinkedIn, GitHub (no form). Also in footer.
  - 404 page.
- **CV download:** one PDF per language (`cv-en.pdf`, `cv-de.pdf`, `cv-tr.pdf`); the button serves the current locale's file and falls back to EN if missing. CV files are uploadable from the admin panel.
- **i18n:**
  - EN is the default locale at `/`; DE at `/de/`, TR at `/tr/`.
  - UI strings in translation files for all 3 locales.
  - Content: EN required; DE/TR optional per entry. Missing translation → show EN content with a small "Not available in German/Turkish" note.
  - Language switcher keeps the current page. `hreflang` + `lang` attributes set.
- **Admin (CMS):** Sveltia CMS at `/admin`, GitHub backend, i18n enabled (multiple files or single-file per entry), collections: `projects`, `pages/about` (singleton), `settings` (social links, CV files, featured projects). Image uploads go to the repo (`src/assets` or `public/uploads`). Usable on mobile.
- **Design:** dark, technical/engineering theme: near-black background, one accent color (e.g. cyan or amber), monospace font for labels/metadata, subtle grid or circuit-trace background motif, generous spacing. Fully responsive (320 px → desktop). Respects `prefers-reduced-motion`.
- **Hosting:** Netlify free tier, new account, default `*.netlify.app` subdomain.

### Later

- Custom domain (`.dev` / `.de`).
- Light theme toggle.
- Project "build log" entries (dated updates inside a project).
- RSS / Open Graph image generation per project.
- Privacy-friendly analytics (e.g. Netlify or GoatCounter).
- Impressum/Datenschutz page if a custom domain or analytics is added (check German requirements at that point).

### Out of scope

- Blog.
- Contact form, comments, user accounts.
- Database or custom backend.
- Migrating content from the old site.

## 3. Tech stack & key decisions

| Area            | Choice                                                              | Rationale                                                                                                                                                                                  |
| --------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Framework       | **Astro** (latest stable) + TypeScript (strict)                     | Static HTML output → fast and SEO-friendly; built-in i18n routing and content collections; React islands possible if needed.                                                               |
| Styling         | **Tailwind CSS**                                                    | Owner already knows it; quick dark theme tokens.                                                                                                                                           |
| Content         | Astro content collections (Markdown/MDX + frontmatter, Zod schemas) | Content lives in Git; typed and validated at build.                                                                                                                                        |
| CMS             | **Sveltia CMS** (GitHub backend)                                    | Free, Git-based, good i18n support, works on mobile; Decap-compatible config. Netlify Identity is deprecated, so auth uses GitHub OAuth via the free `sveltia-cms-auth` Cloudflare Worker. |
| Images          | `astro:assets` (responsive, WebP/AVIF)                              | Performance; gallery photos can be large.                                                                                                                                                  |
| Code blocks     | Astro's built-in Shiki highlighting                                 | No runtime JS.                                                                                                                                                                             |
| Hosting         | Netlify (free)                                                      | Git-based deploys, deploy previews.                                                                                                                                                        |
| CI              | GitHub Actions                                                      | Lint, typecheck, build, e2e on every push/PR.                                                                                                                                              |
| Testing         | Playwright (smoke e2e)                                              | Small, high-value checks.                                                                                                                                                                  |
| Quality         | ESLint, Prettier, `astro check`                                     | Consistent code; Claude Code writes, owner reviews.                                                                                                                                        |
| Package manager | pnpm (or npm if preferred)                                          | Fast, lockfile in repo.                                                                                                                                                                    |

### Content model — `projects`

- `title` (i18n), `slug`, `summary` (i18n, ≤ 160 chars), `body` (i18n, Markdown)
- `category`: `embedded | web | mobile`
- `status`: `planned | in-progress | done`
- `date` (start), `updated` (optional)
- `tags`: string[] (tech, e.g. `STM32`, `CAN`, `React`)
- `course` (optional): related TU course (e.g. "HW/SW Codesign")
- `cover`: image, `gallery`: image[] with captions (i18n)
- `repoUrl` (GitHub/GitLab), `demoUrl` (optional), `youtubeId` (optional)
- `featured`: boolean, `draft`: boolean (drafts not built in production)

## 4. Definition of done (MVP)

1. All MVP pages exist in EN, DE, TR; switching language keeps the current page.
2. A project created in `/admin` (logged in with GitHub) with title, summary, body, 3 photos, a code block and a repo link appears live on the list and detail pages after redeploy, without code changes.
3. A DE/TR page with missing content shows the EN content and the fallback note.
4. CV button downloads the PDF of the current locale (fallback EN).
5. Layout works at 360 px, 768 px and 1280 px without horizontal scroll.
6. Lighthouse (mobile) ≥ 90 in Performance, Accessibility, Best Practices, SEO on Home and a project detail page.
7. `lint`, `typecheck`, `build` and Playwright tests pass in GitHub Actions on `main`.
8. Site is deployed on Netlify; `sitemap.xml`, `robots.txt`, meta tags, `hreflang` present.
9. No phone number or home address anywhere on the public site or public CVs.

## 5. Milestones

1. **M1 — Scaffold & quality gates:** Astro + TS + Tailwind, ESLint/Prettier, `astro check`, Playwright with one smoke test, GitHub Actions workflow, Netlify deploy of a placeholder page.
2. **M2 — Design system & layout:** dark technical theme tokens, fonts, base layout, header/nav, footer, language switcher, i18n routing and UI string files (EN/DE/TR), 404.
3. **M3 — Content model & pages:** `projects` collection + schema, sample projects (1 embedded, 1 web, 1 mobile), Projects list with filter, Project detail (gallery, code, links, YouTube), Home, About, Contact; EN fallback logic.
4. **M4 — Admin panel:** Sveltia CMS config for all collections with i18n, media folder, Cloudflare Worker OAuth, end-to-end test of adding a project from desktop and phone.
5. **M5 — CV, SEO & polish:** CV per locale with fallback, meta/OG tags, sitemap, robots, hreflang, image optimization, accessibility pass, Lighthouse ≥ 90, final content (EN; DE/TR where ready).

## 6. Verification

| Milestone | Checks                                                                                                                                                                                                           |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1        | `pnpm lint`, `pnpm typecheck` (`astro check`), `pnpm build`, `pnpm test:e2e` all pass locally and in Actions; Netlify URL loads.                                                                                 |
| M2        | Browser check at 360/768/1280 px; e2e: `/`, `/de/`, `/tr/` return 200 and have correct `lang`; switcher keeps path.                                                                                              |
| M3        | e2e: list shows 3 sample projects, filter works, detail page renders gallery + highlighted code; DE page with missing translation shows fallback note. `pnpm build` fails on invalid frontmatter (schema check). |
| M4        | Manual: log in at `/admin`, create a draft project with photos, publish → commit appears in GitHub → Netlify redeploys → project visible. Repeat once from phone.                                                |
| M5        | e2e: CV link per locale points to correct PDF (fallback EN); Lighthouse mobile ≥ 90 (manual or `@lhci/cli` in Actions); `sitemap.xml` and `hreflang` present; grep public files for phone number → none.         |

## 7. Open questions

Each question is tagged with the milestone it blocks and must be resolved (and recorded in `docs/decisions.md`) before that milestone starts.

- **[M2]** Accent color: cyan vs. amber vs. green (decide with 2–3 mockups).
- **[M2]** Fonts: self-host all fonts (no Google Fonts CDN, GDPR)? Which families?
- **[M2]** Profile photo: on About only (recommended), or also on Home?
- **[M3]** Featured projects: single source of truth — `projects.featured` or the `settings` list? What happens with more or fewer than 3 featured projects?
- **[M3]** Image folder: `src/assets` (optimized by `astro:assets`) or `public/uploads` (not optimized)?
- **[M3]** Body format: plain Markdown or MDX? (The CMS produces plain Markdown.)
- **[M3]** Is `slug` localized per locale, or one slug shared by all locales (`/de/projects/<en-slug>`)? Affects routing and the language switcher.
- **[M3]** Are gallery captions i18n, and does the `summary ≤ 160 chars` limit apply to every locale?
- **[M3]** Drafts: hidden in production — are they visible in Netlify deploy previews?
- **[M3]** YouTube embed: `youtube-nocookie.com` iframe or a click-to-load facade (privacy + Lighthouse)?
- **[M4]** Sveltia auth needs a Cloudflare account for `sveltia-cms-auth`: which account, who creates it?
- **[M4]** Sveltia i18n file structure: one file per locale vs. one file with all locales (decide after testing the editor on mobile).
- **[M5]** Lighthouse ≥ 90: enforced in CI with `@lhci/cli`, or checked manually?
- **[M5]** DoD #9 (no phone/address): how are CV PDFs uploaded via the admin panel checked? (A grep over `public/` does not read PDF text.)
- **[M5]** DE/TR CV translation: who reviews the German version for correctness?
- **[Later]** Impressum/Datenschutz: is it really only required with a custom domain or analytics? Check German requirements.

Resolved: repository name and visibility → `docs/decisions.md` D5.
