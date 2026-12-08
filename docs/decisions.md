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

2026-12-08 · accepted (numbers pending)

- **Decision:** Production deploys only from `main`. If free-tier credits are tight, disable or limit deploy previews / branch deploys.
- **Rationale:** Every CMS save is a commit → a deploy; the free tier must last the whole month.
- **Free-tier numbers:** TBD — record the real values when the Netlify account is created (monthly credits/build minutes, cost per production deploy, cost per preview deploy).

### D8 — Lint and format scripts

2026-12-08 · accepted

- **Decision:** `pnpm lint` = `eslint . && prettier --check .`; `pnpm format` = `prettier --write .`.
- **Rationale:** CI fails on unformatted code; one command to fix it locally.

### D9 — Node version

2026-12-08 · accepted (Netlify pending)

- **Decision:** Node 26 everywhere (local, `.nvmrc`, GitHub Actions, Netlify). If Netlify does not support 26, use the newest LTS it supports there and note it below.
- **Netlify Node version:** Netlify docs say any version `nvm` can install is supported, and `.nvmrc` has the highest precedence — so `.nvmrc` (`26`) is the single source; no `NODE_VERSION` in `netlify.toml`.
- **To verify on first deploy:** Netlify installs pnpm through corepack, which Node 26 no longer bundles. If the build fails at the pnpm step, change the build command to `npx pnpm@<version> install && npx pnpm@<version> build` (or use the newest LTS that bundles corepack) and record it here.

### D10 — Playwright browsers

2026-12-08 · accepted

- **Decision:** Chromium only for now (desktop + 360 px mobile viewport projects).
- **Rationale:** Fast CI; revisit (WebKit for iOS Safari) in M5 if needed.

### D11 — TypeScript pinned to 6.0.x

2026-12-08 · accepted

- **Decision:** `typescript@~6.0` instead of the latest 7.x (native port).
- **Rationale:** `@astrojs/check` (Volar) needs `<7`, `typescript-eslint` 8.x needs `<6.1`. Revisit when both support TS 7 (`pnpm peers check` must stay clean).
