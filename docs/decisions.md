# Decisions log

Short architecture/process decisions. Newest at the bottom. Open questions live in `SPEC.md` §7 until they are decided here.

Format: **ID — Title** · date · status, then Decision / Rationale.

---

### D1 — Package manager: pnpm

2026-12-08 · accepted

- **Decision:** Use pnpm. Installed globally with `npm install -g pnpm` (Node 26 ships without corepack).
- **Rationale:** Fast installs, strict dependency resolution, lockfile in repo; matches the commands in `SPEC.md` §6.

### D2 — Tailwind CSS 4

2026-12-08 · accepted

- **Decision:** Tailwind 4 via `@tailwindcss/vite` (`astro add tailwind`), CSS-first config (`@theme`), no `tailwind.config.js`.
- **Rationale:** Official, current Astro integration path; the old `@astrojs/tailwind` integration is no longer recommended.

### D3 — Location of the decisions log

2026-12-08 · accepted

- **Decision:** Decisions live in `docs/decisions.md`. `SPEC.md` references this path.

### D4 — Spec filename

2026-12-08 · accepted

- **Decision:** The spec is tracked as `SPEC.md` (upper case).
- **Rationale:** Windows is case-insensitive (`core.ignorecase=true`); fixing the case in the first commit avoids rename problems on Linux CI.

### D5 — Repository

2026-12-08 · accepted

- **Decision:** GitHub repository `portfolio`, public.
- **Rationale:** Public code is part of the portfolio; required for the Sveltia GitHub backend workflow anyway.

### D6 — Deploy path

2026-12-08 · accepted

- **Decision:** Netlify deploys only through its Git integration. GitHub Actions runs checks (lint, typecheck, build, e2e) and has no deploy step.
- **Rationale:** One build per deploy, no Netlify tokens in GitHub secrets.

### D7 — Netlify deploy budget

2026-12-08 · accepted (numbers recorded 2026-12-11)

- **Decision:** Production deploys only from `main`. If free-tier credits are tight, disable or limit deploy previews / branch deploys.
- **Rationale:** Every CMS save is a commit → a deploy; the free tier must last the whole month.
- **Note (2026-12-09):** Deploy previews and branch deploys are **off by default**; enable them only temporarily when needed. In the CMS, batch changes and publish them together (one commit/deploy for several edits) instead of saving each small change separately.
- **First deploy (2026-12-11):** whole build request 19.4 s (build command 5.2 s, 15 pages, 17 files uploaded, 56 MB dependency cache stored).
- **Free-tier numbers (2026-12-11, Netlify credit-based pricing docs):** Free plan = 300 credits/month, hard limit, never charged. Production deploy = 15 credits (→ at most 20 per month, minus traffic). Web bandwidth = 20 credits/GB, web requests = 2 credits per 10,000. Deploy previews, branch deploys and failed deploys are not metered (free). The docs do not say exactly what happens at 0 credits on Free (projects likely stop serving until the next month).
- **Consequence:** Production deploys are the main cost, so the CMS rule above (batch edits, one publish) matters most. Deploy previews can be enabled when useful because they cost no credits.

### D8 — Lint and format scripts

2026-12-08 · accepted

- **Decision:** `pnpm lint` = `eslint . && prettier --check .`; `pnpm format` = `prettier --write .`.
- **Rationale:** CI fails on unformatted code; one command to fix it locally.

### D9 — Node version

2026-12-08 · accepted (Netlify verified 2026-12-11)

- **Decision:** Node 26 everywhere (local, `.nvmrc`, GitHub Actions, Netlify). If Netlify does not support 26, use the newest LTS it supports there and note it below.
- **Netlify Node version:** Netlify docs say any version `nvm` can install is supported, and `.nvmrc` has the highest precedence — so `.nvmrc` (`26`) is the single source; no `NODE_VERSION` in `netlify.toml`.
- **To verify on first deploy:** Netlify installs pnpm through corepack, which Node 26 no longer bundles. If the build fails at the pnpm step, change the build command to `npx pnpm@<version> install && npx pnpm@<version> build` (or use the newest LTS that bundles corepack) and record it here.
- **Note (2026-12-09):** Do not wait for a failing deploy: since Netlify has no corepack with Node 26, `netlify.toml` uses from the start `command = "npx pnpm@<version> install && npx pnpm@<version> build"`, where `<version>` is the exact pnpm version the lockfile was created with (currently `12.26.0`, from `package.json` `"packageManager"`; `pnpm-lock.yaml` only records `lockfileVersion: '9.0'`). Keep both in sync when pnpm is upgraded. (`netlify.toml` change is a code change, done in a separate commit.)
- **Caveat (2026-12-09):** Per Netlify docs, when `pnpm-lock.yaml` exists Netlify runs its own `pnpm install` through corepack **before** the build command, and the docs list no way to skip it. If corepack is unavailable in the build image, that step can fail before the `npx` command runs. Verify on the first real deploy. **Plan B** if it fails there: switch to the newest Node LTS that bundles corepack (`.nvmrc` + GitHub Actions) and record it here.

- **Verified (2026-12-11, first deploy):** Netlify installs corepack itself (`Installing corepack@0.36.0` → `Enabling Node.js Corepack`) on Node 26.15.0 and runs its own `pnpm install` with pnpm 12.26.0 before the build command. The `npx pnpm@12.26.0 install --frozen-lockfile` in `netlify.toml` then finishes in ~30 ms (lockfile already satisfied). Plan B is not needed. The command is redundant but harmless; it may later be simplified to `npx pnpm@12.26.0 build`.

### D10 — Playwright browsers

2026-12-08 · accepted

- **Decision:** Chromium only for now (desktop + 360 px mobile viewport projects).
- **Rationale:** Fast CI; revisit (WebKit for iOS Safari) in M5 if needed.

### D11 — TypeScript pinned to 6.0.x

2026-12-08 · accepted

- **Decision:** `typescript@~6.0` instead of the latest 7.x (native port).
- **Rationale:** `@astrojs/check` (Volar) needs `<7`, `typescript-eslint` 8.x needs `<6.1`. Revisit when both support TS 7 (`pnpm peers check` must stay clean).

### D12 — Featured projects: single source `projects.featured`

2026-12-09 · accepted

- **Decision:** The Home page shows exactly 3 projects, selected only from `projects.featured`. The `settings` collection has no featured list. Drafts are never selected. More than 3 featured → the 3 newest featured; fewer than 3 → fill up to 3 with the newest non-featured projects. "Newest" = `date` descending. If fewer than 3 projects exist in total, show all of them.
- **Rationale:** One source of truth avoids conflicts between two lists; the fallback keeps the Home layout complete without manual curation.

### D13 — Fonts: self-hosted Inter + JetBrains Mono

2026-12-09 · accepted

- **Decision:** Inter (text) and JetBrains Mono (labels/metadata/code), self-hosted from the repo/build output. No Google Fonts CDN or other third-party font requests.
- **Rationale:** GDPR (no IP transfer to Google), no extra DNS/connection cost, better Lighthouse scores.

### D14 — Images in `src/assets`

2026-12-09 · accepted

- **Decision:** Project images (cover, gallery) and CMS uploads go to `src/assets` and are rendered through `astro:assets` (responsive sizes, WebP/AVIF). No `public/uploads`.
- **Rationale:** Gallery photos can be large; build-time optimization is needed for Lighthouse ≥ 90.

### D15 — Body format: plain Markdown

2026-12-09 · accepted

- **Decision:** Project body is plain Markdown (`.md`). No MDX.
- **Rationale:** The CMS produces plain Markdown; no components in content means simpler schemas and no CMS/MDX mismatch.

### D16 — One slug for all locales

2026-12-09 · accepted

- **Decision:** Each project has one `slug` shared by all locales: `/projects/<slug>`, `/de/projects/<slug>`, `/tr/projects/<slug>`.
- **Rationale:** Simple routing; the language switcher only swaps the locale prefix; no slug mapping per locale.

### D17 — YouTube: click-to-load facade

2026-12-09 · accepted

- **Decision:** YouTube videos are shown as a click-to-load facade (thumbnail + play button). Only after a click is the iframe loaded, from `youtube-nocookie.com`.
- **Rationale:** No requests to YouTube before user consent (privacy/GDPR) and no heavy iframe on page load (Lighthouse).

### D18 — Lighthouse enforced in CI

2026-12-09 · accepted

- **Decision:** GitHub Actions runs `@lhci/cli` on Home and one project detail page with mobile settings; the job fails if Performance, Accessibility, Best Practices or SEO is < 90. Added in M5.
- **Rationale:** DoD #6 is checked on every PR instead of manually; regressions are caught early.

### D19 — CV PDF check for phone/address

2026-12-09 · accepted

- **Decision:** In M5, add a CI step that extracts text from every PDF under `public/` with `pdftotext` and fails on regex matches for phone numbers or a home address (along with the existing scan of other public files).
- **Rationale:** DoD #9; CV PDFs are uploaded via the admin panel and a plain grep does not read PDF text.
- **Risk:** The repository is public (D5). A PDF with personal data that is committed by mistake stays in Git history even after CI fails and the file is removed; it would need a history rewrite (and may already be cached/forked). Check CV PDFs before uploading; CI is the safety net, not the primary control.

### D20 — Profile photo on About only

2026-12-09 · accepted

- **Decision:** The optional profile photo is shown only on the About page, not on Home.
- **Rationale:** The Home hero stays focused on role, pitch and featured projects (recruiters skim in < 60 s); one less large image above the fold helps Lighthouse.

### D21 — Accent color: green

2026-12-09 · accepted

- **Decision:** One accent color, green `#4ADE80`, on the near-black background. Chosen from three Home mockups (cyan `#22D3EE`, amber `#F5B841`, green `#4ADE80`). The exact shade may be tuned when the M2 theme tokens are built; any change is recorded here.
- **Rationale:** Fits the embedded/terminal look; high contrast on the dark background (about 11:1). Green also reads as "success", so status (planned / in-progress / done) is never shown by color alone; it always has a text label (also needed for red-green color blindness).

### D22 — First Netlify deploy at the end of M2

2026-12-09 · accepted

- **Decision:** The first Netlify deploy moves from M1 to the end of M2. M2 is first reviewed locally with `astro dev` at 360/768/1280 px; the site is deployed only after the design is approved.
- **Rationale:** The owner wants to see and approve the design locally before publishing anything.
- **Pending until then:** D9 (Netlify corepack / `npx pnpm` check, plan B) and D7 (free-tier numbers) are verified on this first deploy.
- **Done (2026-12-11):** Design approved locally; first production deploy at `https://portfolio-54jo.netlify.app`. Project visibility had to be switched to public (new Netlify projects answered 401 with a team-login redirect). Checked live: `/`, `/de/`, `/tr/` and sub-pages return 200 with correct `lang`; `/olmayan-sayfa`, `/de/…`, `/tr/…` return 404 with the matching localized page (D24); fonts are served from the site itself (no third-party requests, D13).

### D23 — Fonts loaded with the Astro Fonts API

2026-12-11 · accepted

- **Decision:** Inter (400/500/600/700) and JetBrains Mono (400/500) are configured in `astro.config.mjs` with `fontProviders.fontsource()`, subsets `latin` + `latin-ext` (Turkish/German characters). Astro downloads the files at build time and serves them from `dist/_astro/fonts`; Inter is preloaded.
- **Rationale:** Meets D13 (no third-party font requests at runtime) without an extra npm dependency or font files committed to the repo.

### D24 — i18n URLs and 404 pages

2026-12-11 · accepted

- **Decision:** Astro i18n routing with `defaultLocale: "en"` and `prefixDefaultLocale: false`: English at `/…`, German at `/de/…`, Turkish at `/tr/…`. UI strings live in `src/i18n/ui.ts` (English keys are the source of truth; missing keys fail `astro check`). Each locale has a 404 page; Netlify serves `/de/404/` and `/tr/404/` for missing paths under those prefixes (`netlify.toml`), the root `404.html` otherwise. On 404 pages the language switcher links to the locale homes.
- **Rationale:** Clean English URLs, one slug per page (D16), and the language switcher only swaps the prefix. Netlify 404 rules only apply when no file exists (shadowing), so real pages are never affected.

### D25 — Gallery captions and summary limit

2026-12-11 · accepted

- **Decision:** Gallery captions are i18n but optional: each locale may have its own caption; if a DE/TR caption is empty, the English one is shown. The `summary ≤ 160 chars` limit applies to every locale and is enforced by the content schema.
- **Rationale:** Less work for photos that need no translation. The summary is also the page meta description; longer text is cut off in search results (German tends to run longer, so keep it short).

### D26 — Drafts vs. in-progress projects

2026-12-11 · accepted

- **Decision:** `draft: true` means the entry is not ready to publish (unfinished text, missing photos): it is never built in production, but is shown with a visible "DRAFT" label in `astro dev` and Netlify deploy previews / branch deploys (Netlify `CONTEXT` ≠ `production`). A project that is actually being worked on uses `status: in-progress` and is public with an "In progress" label (text, not color only, D21). M3 sample content includes one draft project to test this.
- **Rationale:** The owner wants ongoing work to be visible as "in progress", which is what `status` is for; `draft` only hides unfinished content. Deploy previews cost no credits (D7), so drafts can be reviewed there before publishing.

### D27 — No sample projects on the live site; e2e uses fixtures

2026-12-11 · accepted

- **Decision:** The live site starts with no projects; the owner adds real ones over time. Until then the Projects page and the Home featured section show an empty state. Sample projects (embedded, web, mobile, one draft; DE/TR translations partly missing) live in `tests/fixtures/projects` with placeholder images. `src/content.config.ts` reads `PROJECTS_DIR` (default `src/content/projects`); Playwright builds with `PROJECTS_DIR=./tests/fixtures/projects` into `dist-e2e/` and tests that build. Content files: `<root>/en/<slug>.md` (all fields, collection `projects`) and `<root>/<de|tr>/<slug>.md` (translatable fields only, collection `projectTranslations`).
- **Rationale:** No fake content in public, while M3 features (list, filter, detail, fallback, drafts) are still tested end to end. The per-locale folder layout is provisional until the Sveltia i18n structure is decided in M4 (SPEC §7); only `src/content.config.ts` and `src/lib/projects.ts` depend on it.

### D28 — CMS sign-in via GitHub App and `sveltia-cms-auth`

2026-12-12 · accepted

- **Decision:** `/admin` signs in through the owner's own free Cloudflare account, which runs the `sveltia-cms-auth` Worker. The Worker uses a GitHub App (not an OAuth App) installed only on the `portfolio` repository with Contents read/write. The Worker's `ALLOWED_DOMAINS` is set to the Netlify hostname. The Worker URL is set as `backend.base_url` in `public/admin/config.yml`.
- **Rationale:** A GitHub App only reaches the repositories it is installed on, and its tokens expire and are renewed automatically. An OAuth App would ask for access to all repositories. Netlify Identity is deprecated (SPEC §3).

### D29 — Sveltia i18n structure: `multiple_folders`

2026-12-12 · accepted

- **Decision:** Projects use the `multiple_folders` structure (`src/content/projects/<locale>/<slug>.md`), which is the layout from D27. Fields that are not translated use `i18n: false`, so DE/TR files hold only translated text. The gallery list uses `i18n: duplicate`, with translatable `alt`/`caption` subfields, so items stay in the same order in every locale. About uses a file collection with `src/content/about/{{locale}}.md`. Empty optional fields are left out of the output (`omit_empty_optional_fields`) so that Zod `.optional()` accepts them.
- **Rationale:** No changes are needed in `src/content.config.ts` or `src/lib/projects.ts`. If the editor turns out to be hard to use on mobile, this can be revisited after the M4 phone test.

### D30 — Sveltia loaded from a pinned CDN version; uploads in `src/assets`

2026-12-12 · accepted

- **Decision:** `public/admin/index.html` loads `@sveltia/cms` from unpkg, pinned to an exact version and upgraded by hand. It is not an npm dependency. Project images upload to `src/assets/projects` and are referenced by a path relative to the entry file (`../../../assets/projects/<file>`), so `image()` in the content schema resolves them (D14).
- **Rationale:** The admin is a static page outside the Astro build, so it needs no bundling. Pinning stops an upstream release from changing the editor without notice.

### D31 — SEO: production URL, canonical, hreflang, OG and sitemap

2026-12-12 · accepted

- **Decision:** `site` in `astro.config.mjs` is the production URL (`https://portfolio-54jo.netlify.app`); it is the only place to change when a custom domain is added. Every indexable page has a canonical link and `hreflang` alternates (`en`, `de`, `tr`, `x-default` → English) on that domain, also in deploy previews. URLs end with a slash, like the language switcher and the sitemap. Open Graph and Twitter tags come from the page title and description; project pages add the cover as a 1200 px JPEG `og:image` (`og:type` `article`). Other pages have no share image for now. `@astrojs/sitemap` writes `sitemap-index.xml` + `sitemap-0.xml` (the SPEC's `sitemap.xml`) with `hreflang` alternates and without the noindex 404 pages; drafts are never built in production (D26), so they are not listed. `robots.txt` is built from `src/pages/robots.txt.ts`, disallows `/admin/` and links the sitemap.
- **Rationale:** One source for the domain avoids wrong absolute URLs. Canonical links to production keep preview URLs out of search results. JPEG is the most widely supported format for link previews.

### D32 — CV files, fallback and personal data check

2026-12-12 · accepted

- **Decision:** CVs are `public/cv/cv-{en,de,tr}.pdf`, served at `/cv/…`. Their paths are in `src/data/settings.json` (`cv.en` required, `cv.de` / `cv.tr` optional) and are edited in the CMS settings (file fields that upload to `public/cv`). The build fails if a path does not point to a PDF under `public/`. The CV button (Home CTA and Contact page) links the current locale's PDF and falls back to English with an "(English)" note; the link sets `hreflang` to the file's language and a `download` file name. The published PDFs are the owner's "web" versions without a phone number (checked before commit: text and PDF metadata). The DE/TR CVs are published without an outside review, by the owner's choice (closes the SPEC §7 question). D19 is implemented as `scripts/check-pii.mjs` (`pnpm check:pii`): after the build, CI scans text files and PDF text (`pdftotext`) in `dist/` for phone numbers and German/Turkish address patterns.
- **Rationale:** Paths in settings let the CMS replace a CV under any file name without code changes. Scanning `dist/` covers everything that is actually published, including `public/` files. The fallback path is not covered by e2e because all three CVs exist; it is a two-line function (`getCv` in `src/lib/settings.ts`).
