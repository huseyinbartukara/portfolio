# portfolio

Personal portfolio of Hüseyin Bartu Kara — Astro + TypeScript + Tailwind CSS, deployed on Netlify.

- Spec: [`SPEC.md`](SPEC.md)
- Decisions: [`docs/decisions.md`](docs/decisions.md)

## Requirements

- Node 26 (see `.nvmrc`)
- pnpm (`npm install -g pnpm`; version pinned in `package.json` → `packageManager`)

## Setup

```sh
pnpm install
pnpm exec playwright install chromium   # once, for e2e tests
```

## Scripts

| Command          | What it does                                    |
| ---------------- | ----------------------------------------------- |
| `pnpm dev`       | Dev server at `http://localhost:4321`           |
| `pnpm build`     | Production build to `dist/`                     |
| `pnpm preview`   | Serve the production build                      |
| `pnpm lint`      | ESLint + Prettier check                         |
| `pnpm format`    | Format all files with Prettier                  |
| `pnpm typecheck` | `astro check` (TypeScript + Astro diagnostics)  |
| `pnpm test:e2e`  | Playwright smoke tests (run `pnpm build` first) |

## CI / deploy

- GitHub Actions (`.github/workflows/ci.yml`): lint → typecheck → build → e2e on pushes to `main` and on pull requests.
- Netlify deploys `main` through its Git integration (`netlify.toml`).
