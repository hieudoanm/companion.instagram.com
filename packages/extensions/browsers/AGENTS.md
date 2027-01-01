# AGENTS.md — packages/extensions/browsers

**Instagram Companion** browser extension. TypeScript/Vite WebExtension builds
for Manifest V3 (Chromium/Firefox ≥ 109) and Manifest V2 (legacy
Firefox/browsers), plus a Swift/Xcode Safari wrapper.

## Structure

- `typescript/` — WebExtension package, Vite builds, tests, public assets and
  manifests
- `typescript/src/background/index.ts` and `typescript/src/content/index.ts` —
  the two extension entries; there is no toolbar popup because the floating
  widget exposes the controls in-page
- `typescript/src/features/save-images/` — `download.ts` (DOM-free), `insta.ts`
  (content-only scraping) + tests
- `typescript/src/features/blocker/` — `blocker.ts` (content-only blocker:
  redirects reel pages and hides reel/sponsored feed `article`s via
  MutationObserver) + tests
- `typescript/src/features/floating-widget/` — Shadow DOM quick-action/control
  widget (quick actions, download-all, enabled/feed-filter toggles) + tests
- `typescript/src/shared/` — `messages.ts` action constants/types, `logger.ts`
- `swift/` — SwiftUI host app, Safari web-extension handler and Xcode project
- `swift/Resources/` — generated copy of `typescript/dist/v3`; do not edit it
- `download/` — final shared release-ready artifacts:
  `@companion.instagram.com/browser-v{2,3}.{zip,xpi,crx}` plus Safari zip

Dependency direction is artifact-based:
`typescript/src → typescript/dist/v3 → swift/Resources → Safari .appex/.app`.

## Commands

Run from `packages/extensions/browsers`:

```bash
make build          # TypeScript vite x2 + assemble typescript/dist/v2 + dist/v3
make package        # + download/@companion.instagram.com/browser-v{2,3}.{zip,xpi,crx}
make safari         # refresh TypeScript build, copy to swift/Resources, xcodebuild
```

The TypeScript build is Vite: `ENTRY=content|background` produces IIFE bundles
in `typescript/.build/`, then the Makefile assembles both variants. The root
Makefile only delegates into `typescript/` and `swift/`.

TypeScript package commands (run inside `typescript/` or through the root
Makefile delegates):

```bash
pnpm install
pnpm run typecheck     # tsc --noEmit
pnpm run test          # vitest + v8 coverage, jsdom; 80% thresholds
pnpm run lint:check    # eslint without --fix
pnpm run format:check  # prettier check
```

Useful Makefile delegates:

```bash
make lint lint-check typecheck test test-coverage format format-check
make zip xpi crx clean
```

## Conventions

- Use the `@/` import alias for `src/` modules rather than relative parent
  imports; the alias is configured in `tsconfig.json`, Vite, and Vitest.
- Tests live in a `__tests__/` directory beside the unit they cover (for example
  `typescript/src/features/blocker/__tests__/blocker.test.ts`).
- Content script + manifests are scoped to `instagram.com` / `www.instagram.com`
  only — do not widen host permissions.
- Context-menu clicks carry no coordinates: `content.ts` records the last
  `contextmenu` event position and the background sends collect requests without
  `x`/`y` so the content script falls back to it.
- `features/save-images/download.ts` must stay DOM-free and side-effect-free —
  it is imported by the background (no DOM) and unit-tested.
- `features/save-images/insta.ts` is content-script-only (touches `document`).
- Message actions live in `shared/messages.ts` — background, content, and widget
  all import the constants; never string-literal actions.
- `chrome.downloads` filenames are `Instagram/<slug>/NN.<ext>`;
  `conflictAction: 'uniquify'` — keep filenames stable for dedup UX.
- Enabled toggle is `storage.sync['enabled']` (default on); check it in both the
  background (before queueing) and the content script (before collecting). Feed
  filters use `storage.sync['blockReels']` and `storage.sync['blockSponsored']`
  (both default on) — read them in the content script and re-run feed
  enforcement/filtering on change. Reel pages redirect to the home feed while
  `blockReels` is enabled; feed filtering is viewport-aware so distant posts
  keep the feed layout intact and Instagram does not continuously fetch
  replacements while the page is at rest.
- Swift packaging consumes only `typescript/dist/v3`. Do not make Xcode depend
  on TypeScript sources, and do not edit generated `swift/Resources` files.
- Keep `pnpm lint:check`, `pnpm typecheck`, and `pnpm test` clean before
  committing.

## Validation

`(cd typescript && pnpm run typecheck && pnpm run test)` (80% coverage) plus
`pnpm exec web-ext lint --source-dir dist/v2` before releasing. Run
`make package` and, on macOS, `make safari` before publishing artifacts.
