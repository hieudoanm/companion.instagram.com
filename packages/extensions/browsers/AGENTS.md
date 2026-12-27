# AGENTS.md — packages/extensions/browsers

Instagram Companion browser extension. TypeScript, Manifest V3
(Chromium) + V2 (Firefox) from one source, webpack dual build, vitest.

## Structure

- `src/background/index.ts` and `src/content/index.ts` — the two extension
  entries; there is no toolbar popup because the floating widget exposes the
  controls in-page
- `src/features/save-images/` — `download.ts` (DOM-free), `insta.ts`
  (content-only scraping) + tests
- `src/features/blocker/` — `blocker.ts` (content-only blocker: redirects
  reel pages and hides reel/sponsored feed `article`s via MutationObserver) +
  tests
- `src/features/floating-widget/` — Shadow DOM quick-action/control widget
  (quick actions, download-all, enabled/feed-filter toggles) + tests
- Tests live in a `__tests__/` directory beside the unit they cover
  (for example `src/features/blocker/__tests__/blocker.test.ts`)
- `src/shared/` — `messages.ts` action constants/types, `logger.ts`
- `public/manifest/v2|v3/` — MV2 + MV3 manifests (kept in sync)
- `dist/v2` + `dist/v3` — built bundles; `download/` — packaged artifacts

## Commands

```bash
pnpm install          # standalone package — no workspace root yet
pnpm typecheck        # tsc --noEmit
pnpm lint:check       # eslint (lint mutates with --fix)
pnpm test             # vitest + v8 coverage, jsdom; 80% thresholds
pnpm build            # webpack -> dist/v2 + dist/v3, then `make build`
make lint             # web-ext lint both builds
make zip|xpi|crx      # package artifacts into download/
```

## Conventions

- Use the `@/` import alias for `src/` modules rather than relative parent
  imports; the alias is configured in `tsconfig.json`, webpack, and Vitest.
- Content script + manifests are scoped to `instagram.com` /
  `www.instagram.com` only — do not widen host permissions.
- Context-menu clicks carry no coordinates: `content.ts` records the last
  `contextmenu` event position and the background sends collect requests
  without `x`/`y` so the content script falls back to it.
- `features/save-images/download.ts` must stay DOM-free and side-effect-free — it is
  imported by the background (no DOM) and unit-tested.
- `features/save-images/insta.ts` is content-script-only (touches `document`).
- Message actions live in `shared/messages.ts` — background, content, and
  widget all import the constants; never string-literal actions.
- `chrome.downloads` filenames are `Instagram/<slug>/NN.<ext>`;
  `conflictAction: 'uniquify'` — keep filenames stable for dedup UX.
- Enabled toggle is `storage.sync['enabled']` (default on); check it in
  both the background (before queueing) and the content script (before
  collecting). Feed filters use `storage.sync['blockReels']` and
  `storage.sync['blockSponsored']` (both default on) — read them in the
  content script and re-run feed enforcement/filtering on change. Reel pages
  redirect to the home feed while `blockReels` is enabled; feed filtering is
  viewport-aware so distant posts keep the feed layout intact and Instagram
  does not continuously fetch replacements while the page is at rest.
- Keep `pnpm lint:check`, `pnpm typecheck`, and `pnpm test` clean before
  committing; `pnpm build` explicitly runs lint/format, webpack, and artifact packaging.

## Validation

`pnpm lint:check` + `pnpm typecheck` + `pnpm test` clean; `make lint`
(web-ext) on both builds before release.
