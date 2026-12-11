# SPEC — Portfolio v2 (huseyinbartukara)

Status: draft v0.2 (2026-12-09). Source of truth once the repo exists: `SPEC.md` + `docs/decisions.md` in the repo.

## 1. Goal & audience

- **Goal:** A fast, mobile-first, trilingual portfolio that represents Hüseyin Bartu Kara for embedded/automotive **Werkstudent** and junior roles in Germany. It shows 3 years of web/mobile work and the ongoing transition to embedded systems (M.Sc. Embedded Systems, TU Chemnitz).
- **Audience:** Recruiters and engineers at automotive/embedded companies (skim in < 60 s, often on mobile), plus TU Chemnitz contacts.
- **Owner workflow:** New projects are added from a web admin panel (`/admin`), without touching code. Each save commits to the repo and triggers a redeploy.

## 2. Scope

### MVP

- **Pages** (each in EN / DE / TR):
  - Home: hero (name, role line, short pitch), featured projects (3, selection rule in D12), CTA buttons (Projects, CV, Contact).
  - About: short bio, journey timeline (web/mobile developer → M.Sc. Embedded), skills grouped (Embedded / Web & Mobile / Tools), optional profile photo (About only, D20).
  - Projects list: cards with cover image, title, short summary, tags, status; filter by category (Embedded / Web / Mobile / All).
  - Project detail: title, summary, cover, metadata (category, status, date, tech tags, related TU course), rich body (plain Markdown, D15) with syntax-highlighted code blocks, photo gallery with lightbox, repo link (GitHub or GitLab), optional live demo link, optional YouTube embed (click-to-load facade, D17).
  - Contact: email, LinkedIn, GitHub (no form). Also in footer.
  - 404 page.
- **CV download:** one PDF per language (`cv-en.pdf`, `cv-de.pdf`, `cv-tr.pdf`); the button serves the current locale's file and falls back to EN if missing. CV files are uploadable from the admin panel.
- **i18n:**
  - EN is the default locale at `/`; DE at `/de/`, TR at `/tr/`.
  - UI strings in translation files for all 3 locales.
  - Content: EN required; DE/TR optional per entry. Missing translation → show EN content with a small "Not available in German/Turkish" note.
  - Language switcher keeps the current page. `hreflang` + `lang` attributes set.
- **Admin (CMS):** Sveltia CMS at `/admin`, GitHub backend, i18n enabled (multiple files or single-file per entry), collections: `projects`, `pages/about` (singleton), `settings` (social links, CV files). Image uploads go to the repo under `src/assets` (D14). Usable on mobile.
- **Design:** dark, technical/engineering theme: near-black background, one accent color (green `#4ADE80`, D21), monospace font for labels/metadata (self-hosted Inter + JetBrains Mono, D13), subtle grid or circuit-trace background motif, generous spacing. Fully responsive (320 px → desktop). Respects `prefers-reduced-motion`.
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

| Area            | Choice                                                          | Rationale                                                                                                                                                                                  |
| --------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Framework       | **Astro** (latest stable) + TypeScript (strict)                 | Static HTML output → fast and SEO-friendly; built-in i18n routing and content collections; React islands possible if needed.                                                               |
| Styling         | **Tailwind CSS**                                                | Owner already knows it; quick dark theme tokens.                                                                                                                                           |
| Content         | Astro content collections (Markdown + frontmatter, Zod schemas) | Content lives in Git; typed and validated at build.                                                                                                                                        |
| CMS             | **Sveltia CMS** (GitHub backend)                                | Free, Git-based, good i18n support, works on mobile; Decap-compatible config. Netlify Identity is deprecated, so auth uses GitHub OAuth via the free `sveltia-cms-auth` Cloudflare Worker. |
| Images          | `astro:assets` (responsive, WebP/AVIF)                          | Performance; gallery photos can be large.                                                                                                                                                  |
| Code blocks     | Astro's built-in Shiki highlighting                             | No runtime JS.                                                                                                                                                                             |
| Hosting         | Netlify (free)                                                  | Git-based deploys, deploy previews.                                                                                                                                                        |
| CI              | GitHub Actions                                                  | Lint, typecheck, build, e2e on every push/PR.                                                                                                                                              |
| Testing         | Playwright (smoke e2e)                                          | Small, high-value checks.                                                                                                                                                                  |
| Quality         | ESLint, Prettier, `astro check`                                 | Consistent code; Claude Code writes, owner reviews.                                                                                                                                        |
| Package manager | pnpm (D1)                                                       | Fast, lockfile in repo.                                                                                                                                                                    |

### Content model — `projects`

- `title` (i18n), `slug` (one slug for all locales, D16), `summary` (i18n, ≤ 160 chars in every locale, D25), `body` (i18n, Markdown)
- `category`: `embedded | web | mobile`
- `status`: `planned | in-progress | done`
- `date` (start), `updated` (optional)
- `tags`: string[] (tech, e.g. `STM32`, `CAN`, `React`)
- `course` (optional): related TU course (e.g. "HW/SW Codesign")
- `cover`: image, `gallery`: image[] with optional captions (i18n, English fallback, D25)
- `repoUrl` (GitHub/GitLab), `demoUrl` (optional), `youtubeId` (optional)
- `featured`: boolean (single source for Home featured projects, D12), `draft`: boolean (hidden in production, shown with a "DRAFT" label in dev and deploy previews, D26; not the same as `status: in-progress`)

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

1. **M1 — Scaffold & quality gates:** Astro + TS + Tailwind, ESLint/Prettier, `astro check`, Playwright with one smoke test, GitHub Actions workflow, Netlify config (`netlify.toml`). The first Netlify deploy is moved to the end of M2 (D22).
2. **M2 — Design system & layout:** dark technical theme tokens, fonts, base layout, header/nav, footer, language switcher, i18n routing and UI string files (EN/DE/TR), 404. Reviewed locally (`astro dev`) at 360/768/1280 px, then first Netlify deploy (D22).
3. **M3 — Content model & pages:** `projects` collection + schema, sample projects (1 embedded, 1 web, 1 mobile), Projects list with filter, Project detail (gallery, code, links, YouTube), Home, About, Contact; EN fallback logic.
4. **M4 — Admin panel:** Sveltia CMS config for all collections with i18n, media folder, Cloudflare Worker OAuth, end-to-end test of adding a project from desktop and phone.
5. **M5 — CV, SEO & polish:** CV per locale with fallback, meta/OG tags, sitemap, robots, hreflang, image optimization, accessibility pass, Lighthouse ≥ 90, final content (EN; DE/TR where ready).

## 6. Verification

| Milestone | Checks                                                                                                                                                                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1        | `pnpm lint`, `pnpm typecheck` (`astro check`), `pnpm build`, `pnpm test:e2e` all pass locally and in Actions.                                                                                                                                           |
| M2        | Browser check at 360/768/1280 px; e2e: `/`, `/de/`, `/tr/` return 200 and have correct `lang`; switcher keeps path; after local approval, Netlify URL loads (D22).                                                                                      |
| M3        | e2e: list shows 3 sample projects, filter works, detail page renders gallery + highlighted code; DE page with missing translation shows fallback note. `pnpm build` fails on invalid frontmatter (schema check).                                        |
| M4        | Manual: log in at `/admin`, create a draft project with photos, publish → commit appears in GitHub → Netlify redeploys → project visible. Repeat once from phone.                                                                                       |
| M5        | e2e: CV link per locale points to correct PDF (fallback EN); Lighthouse mobile ≥ 90 enforced by `@lhci/cli` in Actions (D18); `sitemap.xml` and `hreflang` present; CI scans `public/` files and PDF text (`pdftotext`) for phone/address → none (D19). |

## 7. Open questions

Each question is tagged with the milestone it blocks and must be resolved (and recorded in `docs/decisions.md`) before that milestone starts.

- **[M4]** Sveltia auth needs a Cloudflare account for `sveltia-cms-auth`: which account, who creates it?
- **[M4]** Sveltia i18n file structure: one file per locale vs. one file with all locales (decide after testing the editor on mobile).
- **[M5]** DE/TR CV translation: who reviews the German version for correctness?
- **[Later]** Impressum/Datenschutz: is it really only required with a custom domain or analytics? Check German requirements.

Resolved: repository name and visibility → `docs/decisions.md` D5; featured projects → D12; fonts → D13; image folder → D14; body format → D15; slug → D16; YouTube embed → D17; Lighthouse in CI → D18; CV PDF check (DoD #9) → D19; profile photo → D20; accent color → D21; gallery captions and summary limit → D25; drafts in previews → D26.
