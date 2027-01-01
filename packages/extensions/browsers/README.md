# Instagram Companion

Browser extension that downloads images and videos from Instagram posts — no
copy-paste, files land straight in `Downloads/Instagram/<post>/`. Chromium
(Manifest V3) and legacy Firefox/browser (Manifest V2) builds share one
TypeScript source.

## Features

- **Download one image or video** — right-click media on instagram.com →
  _Download Instagram image_ or _Download Instagram video_.
- **Download a whole post** — right-click in a post → _Download media in this
  post_. Carousel media are collected from the post container and saved as
  `01.jpg`, `02.mp4`, …
- **Download all media on the page** — the floating-widget button scans every
  rendered post/article and queues all visible media at once.
- **Highest resolution images** — picks the largest `srcset` candidate, not the
  thumbnail the page displays.
- **Floating quick actions** — a fixed top-right circle that expands on
  hover/focus into _Back to Top_, _Refresh_, download-all, enabled, reel-filter,
  and sponsored-filter controls, then collapses on mouse leave.
- **Reel and sponsored filtering** — `/reel/` and `/reels/` pages redirect to
  the home feed while reel blocking is enabled; matching feed posts are hidden
  in a viewport-aware way so infinite scroll does not refetch continuously.

## How it works

- `typescript/src/content/index.ts` runs only on `instagram.com` and
  `www.instagram.com`. It records the last right-click coordinates (context menu
  clicks carry no position), answers `IG_COLLECT_AT_POINT` / `IG_COLLECT_PAGE`
  messages with media URLs + post slug, exposes downloader and feed-filter
  controls in the floating widget, and honors the enabled toggle.
- `typescript/src/background/index.ts` registers context-menu items
  (`chrome.contextMenus`, `documentUrlPatterns` scoped to Instagram), forwards
  collect requests to the tab's content script, and queues each URL through
  `chrome.downloads` with `conflictAction: 'uniquify'`.
- `typescript/src/features/save-images/insta.ts` does the DOM work:
  `elementFromPoint` → closest `article`/`li`/`[role="article"]` post container
  → deduped media list, plus the `/p|reel|tv/<shortcode>` slug for filenames.
- `typescript/src/features/save-images/download.ts` is pure and unit-tested:
  `srcset` parsing, best-URL selection, extension detection, filename building.

Filenames: `Instagram/<post-shortcode or "post">/NN.<ext>` — Instagram CDN URLs
often lack an extension, so `jpg` is assumed for images and `mp4` for videos in
that case.

## Install

### Development (load unpacked)

```bash
pnpm install
make build        # produces typescript/dist/v2 (MV2) and typescript/dist/v3 (MV3)
```

- **Chrome / Edge**: `chrome://extensions` → Developer mode → _Load unpacked_ →
  select `typescript/dist/v3`.
- **Firefox**: `about:debugging#/runtime/this-firefox` → _Load Temporary Add-on_
  → select `typescript/dist/v3/manifest.json` (or package the `.xpi`). Use
  `typescript/dist/v2` for legacy Firefox/browser builds.

### Packaged builds

```bash
make package      # zip + xpi + crx → download/
```

Artifacts are release-ready as
`@companion.instagram.com/browser-v{2,3}.{zip,xpi,crx}` in `download/`.

## Develop

Run from `packages/extensions/browsers`:

```bash
make typecheck       # tsc --noEmit (strict)
make test            # vitest
make test-coverage   # vitest, 80% coverage thresholds
make lint            # eslint --fix
make lint-check      # eslint without --fix
make format          # prettier
make build           # Vite content/background builds + assemble MV2/MV3
make safari          # macOS: package the Swift/Safari wrapper
```

TypeScript package commands can also run inside `typescript/` with
`pnpm run typecheck`, `pnpm run test`, `pnpm run lint:check`, and so on.

## Layout

```text
typescript/
  Makefile               MV2/MV3 build + zip/xpi/crx packaging
  vite.config.mts        ENTRY=content|background IIFE builds
  vitest.config.mts      80% coverage thresholds
  public/manifest/{v2,v3}/manifest.json
  public/icons/          extension icons
  public/fonts/          floating-widget fonts
  src/
    background/index.ts  context menus + chrome.downloads
    content/index.ts     Instagram collector, widget wiring, filter settings
    features/
      blocker/           reel page redirects + reel/sponsored feed hiding
      floating-widget/   Shadow DOM in-page controls (no toolbar popup)
      save-images/       DOM collection + pure download helpers
    shared/              message constants/types + logger
  dist/v2 dist/v3        assembled extensions (gitignored)
swift/                   SwiftUI host app + Safari web-extension wrapper
  Makefile               Safari .app/.appex packaging
  project.yml            xcodegen source for the Xcode project
  App/                   SwiftUI host app
  Handler/               SafariWebExtensionHandler
  Resources/             generated copy of typescript/dist/v3 — do not edit
download/                final shared artifacts (gitignored)
```

Dependency direction is one-way and artifact-based:
`typescript/src → typescript/dist/v3 → swift/Resources → Safari .appex/.app`.

## License

MIT
