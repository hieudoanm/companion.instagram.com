# Instagram Companion

Browser extension that downloads images from Instagram posts — no tabs
opened, no copy-paste, files land straight in `Downloads/Instagram/<post>/`.

Chromium (Manifest V3) and Firefox (Manifest V2) builds from the same
source.

## Features

- **Download one image** — right-click an image on instagram.com →
  _Download Instagram image_.
- **Download a whole post** — right-click anywhere in a post (feed card,
  carousel, or profile grid tile that opens a post) →
  _Download images in this post_. Carousel slides are collected from the
  post container and saved as `01.jpg`, `02.jpg`, …
- **Download all images on the page** — the floating-widget button scans
  every rendered post/article and queues all images at once.
- **Highest resolution** — picks the largest `srcset` candidate, not the
  thumbnail the page displays.
- **Floating quick actions** — a fixed top-right circle that expands on
  hover/focus into _Back to Top_, _Refresh_, download-all, enabled,
  reel-filter, and sponsored-filter controls, then collapses on mouse leave.
- **Enable/disable and feed-filter toggles** in the widget (`storage.sync`).

## How it works

- `content.ts` runs only on `instagram.com`/`www.instagram.com`. It records
  the last right-click coordinates (context menu clicks carry no position),
  answers `IG_COLLECT_AT_POINT` / `IG_COLLECT_PAGE` messages with image
  URLs + post slug, exposes downloader and feed-filter controls in the
  floating widget, and honors the enabled toggle.
- `background.ts` registers the two context-menu items
  (`chrome.contextMenus`, `documentUrlPatterns` scoped to Instagram),
  forwards collect requests to the tab's content script, and queues each
  URL via `chrome.downloads` with `conflictAction: 'uniquify'`.
- Reel blocking is page- and feed-aware: `/reel/` and `/reels/` pages redirect
  to the home feed while enabled, and reel posts in feeds are hidden. Feed
  filtering is viewport-aware: matching posts near the visible area are
  hidden, while distant posts remain in the layout so Instagram's infinite
  scroll does not continuously fetch replacements while the page is at rest.
- `lib/insta.ts` does the DOM work: `elementFromPoint` → closest
  `article`/`li`/`[role="article"]` post container → deduped image list,
  plus the `/p|reel|tv/<shortcode>` slug for filenames.
- `lib/download.ts` is pure and unit-tested: `srcset` parsing, best-URL
  selection, extension detection, filename building.

Filenames: `Instagram/<post-shortcode or "post">/NN.<ext>` — Instagram CDN
URLs often lack an extension, so `jpg` is assumed in that case.

## Commands

```bash
pnpm install
pnpm build            # webpack -> dist/v2 + dist/v3, then `make build`
pnpm typecheck          # tsc --noEmit
pnpm lint:check         # eslint
pnpm test               # vitest + v8 coverage (80% thresholds)
make build              # dist -> download/{v2,v3}/{zip,xpi,crx}
make lint               # web-ext lint on both builds
```

Load unpacked: `chrome://extensions` → Developer mode → _Load unpacked_ →
`dist/v3` (Chromium) or `dist/v2` (Firefox).

## Layout

```
src/
  background.ts      context menus + chrome.downloads
  content.ts         instagram.com collector + click tracking
  lib/
    messages.ts      shared action names + types
    insta.ts         DOM image/post collection
    download.ts      pure URL/filename helpers (tested)
public/
  manifest/v2|v3     Chromium MV3 + Firefox MV2 manifests
```
