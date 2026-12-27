# packages/extensions — Instagram Companion browser extension

`instagram-companion` — Instagram Companion media downloader plus feed cleanup.
TypeScript, MV3 (Chromium) + V2 (Firefox) from one sourcebase, webpack dual
build, vitest. See `browsers/AGENTS.md` for details.

## Features

- **Save images** — right-click or context-menu action downloads images from
  Instagram posts (`features/save-images/`).
- **Feed blocker** — hides reel and sponsored `article`s via MutationObserver
  (`features/blocker/`).

## Layout

- `browsers/src/background/index.ts` and `src/content/index.ts` — the two
  extension entries; `features/floating-widget/` provides the in-page controls
- `browsers/src/features/save-images/` — `download.ts` (DOM-free), `insta.ts`
  (content-only scraping) + tests
- `browsers/src/features/blocker/` — `blocker.ts` feed filter + tests
- `browsers/src/shared/` — `messages.ts` action constants/types, `logger.ts`
- `browsers/public/manifest/v2|v3/` — MV2 + MV3 manifests (kept in sync)
- `browsers/dist/v2` + `dist/v3` — built bundles; `download/` — packaged
  artifacts

## Commands

Run inside `browsers/` (install from repo root first):

```bash
pnpm typecheck && pnpm lint:check && pnpm test
pnpm build            # webpack -> dist/v2 + dist/v3
make lint && make zip|xpi|crx   # web-ext lint + package artifacts
```

## Conventions

- Keep `public/manifest/v2|v3/` manifests in sync.
- Scraping logic stays in `insta.ts`/`download.ts` — DOM-free parts are
  unit-tested with jsdom; keep them separable.
- Blocker sweeps must be idempotent under Instagram's SPA navigation and DOM
  mutations.
