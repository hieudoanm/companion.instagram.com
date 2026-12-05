# Contributing to instagram.com

Thanks for contributing to the companion.instagram.com project — an Instagram image
downloader browser extension and its landing site.

## Repository layout

- `packages/landing` — Next.js static-export landing page deployed to GitHub
  Pages.
- `packages/extensions/browsers` — browser extensions.
- `assets/` — canonical SVG/PNG/GIF sources; rendered assets are synced into
  `packages/landing/public/` via `assets/sync-assets.sh`.
- `scripts/` — install helpers for the extensions.

## Setup

```bash
git clone https://github.com/hieudoanm/companion.instagram.com.git
cd companion.instagram.com
pnpm install
pnpm dev          # landing dev server via turbo
```

## Conventions

- Conventional Commits (`type(scope): subject`, lower-case imperative) —
  enforced by the `commit-msg` hook.
- Prettier formats staged JS/TS/JSON/Markdown/CSS/YAML via lint-staged.
- Keep diffs minimal; do not commit `out/`, `.next/`, `node_modules/`, or
  generated notebook payloads.
- Honesty in copy: do not claim Instagram features the public API cannot
  provide; document gaps explicitly.

## Definition of done

- [ ] `pnpm typecheck`, `pnpm lint`, and relevant `pnpm test` pass
- [ ] `pnpm build` succeeds and new routes appear as static entries
- [ ] No secrets or credentials committed
