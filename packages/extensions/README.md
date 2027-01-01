# packages/extensions — Instagram Companion browser extension

`@companion.instagram.com/browser` — Instagram Companion media downloader plus
feed cleanup. Vite + TypeScript, MV3 (Chromium/Firefox ≥ 109) + MV2 (legacy
Firefox/browsers) from one sourcebase, vitest, plus a Swift/Xcode Safari
wrapper. See `browsers/AGENTS.md` for details.

## Features

- **Save images** — right-click or context-menu action downloads images from
  Instagram posts (`features/save-images/`).
- **Feed blocker** — hides reel and sponsored `article`s via MutationObserver
  (`features/blocker/`).

## Layout

- `browsers/typescript/src/background/index.ts` and
  `browsers/typescript/src/content/index.ts` — the two extension entries;
  `features/floating-widget/` provides the in-page controls
- `browsers/typescript/src/features/save-images/` — `download.ts` (DOM-free),
  `insta.ts` (content-only scraping) + tests
- `browsers/typescript/src/features/blocker/` — `blocker.ts` feed filter + tests
- `browsers/typescript/src/shared/` — `messages.ts` action constants/types,
  `logger.ts`
- `browsers/typescript/public/manifest/v2|v3/` — MV2 + MV3 manifests (kept in
  sync)
- `browsers/typescript/dist/v2` + `dist/v3` — built bundles; `download/` —
  packaged artifacts
- `browsers/swift/` — SwiftUI host app and Safari web-extension wrapper

## Commands

Run inside `browsers/` (install from repo root first):

```bash
make typecheck && make lint-check && make test-coverage
make build            # Vite -> typescript/dist/v2 + typescript/dist/v3
make package          # zip/xpi/crx artifacts in download/
```

## Conventions

- Keep `typescript/public/manifest/v2|v3/` manifests in sync.
- Scraping logic stays in `insta.ts`/`download.ts` — DOM-free parts are
  unit-tested with jsdom; keep them separable.
- Blocker sweeps must be idempotent under Instagram's SPA navigation and DOM
  mutations.
