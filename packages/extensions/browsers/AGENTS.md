# AGENTS.md — packages/extensions/browsers

Instagram image downloader browser extension. TypeScript, Manifest V3
(Chromium) + V2 (Firefox) from one source, webpack dual build, vitest.

## Structure

- `src/background/index.ts`, `src/content/index.ts`, `src/popup/index.ts` —
  the three extension entries
- `src/features/save-images/` — `download.ts` (DOM-free), `insta.ts`
  (content-only scraping) + tests
- `src/features/blocker/` — `blocker.ts` (content-only feed filter: hides
  reel and sponsored `article`s via MutationObserver) + tests
- `src/shared/` — `messages.ts` action constants/types, `logger.ts`
- `public/manifest/v2|v3/` — MV2 + MV3 manifests (kept in sync)
- `dist/v2` + `dist/v3` — built bundles; `download/` — packaged artifacts

## Commands

```bash
pnpm install          # standalone package — no workspace root yet
pnpm typecheck        # tsc --noEmit
pnpm lint:check       # eslint (lint mutates with --fix)
pnpm test             # vitest, jsdom
pnpm build            # webpack -> dist/v2 + dist/v3, then `make build`
make lint             # web-ext lint both builds
make zip|xpi|crx      # package artifacts into download/
```

## Conventions

- Content script + manifests are scoped to `instagram.com` /
  `www.instagram.com` only — do not widen host permissions.
- Context-menu clicks carry no coordinates: `content.ts` records the last
  `contextmenu` event position and the background sends collect requests
  without `x`/`y` so the content script falls back to it.
- `features/save-images/download.ts` must stay DOM-free and side-effect-free — it is
  imported by the background (no DOM) and unit-tested.
- `features/save-images/insta.ts` is content-script-only (touches `document`).
- Message actions live in `shared/messages.ts` — background, content, and
  popup all import the constants; never string-literal actions.
- `chrome.downloads` filenames are `Instagram/<slug>/NN.<ext>`;
  `conflictAction: 'uniquify'` — keep filenames stable for dedup UX.
- Enabled toggle is `storage.sync['enabled']` (default on); check it in
  both the background (before queueing) and the content script (before
  collecting). Feed filters use `storage.sync['blockReels']` and
  `storage.sync['blockSponsored']` (both default on) — read them in the
  content script and re-run `applyFeedFilters` on change.
- Keep `pnpm lint:check`, `pnpm typecheck`, and `pnpm test` clean before
  committing; `pnpm build` runs prettier --write via prebuild.

## Validation

`pnpm lint:check` + `pnpm typecheck` + `pnpm test` clean; `make lint`
(web-ext) on both builds before release.
