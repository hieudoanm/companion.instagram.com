# 04 — Architecture

## TypeScript extension

All WebExtension source lives under `packages/extensions/browsers/typescript`.

- **`src/shared/messages.ts`** — message contract: `COLLECT_AT_POINT_ACTION`,
  `COLLECT_PAGE_ACTION`, `DOWNLOAD_ACTION`, `ENABLED_KEY`; `ImageItem` carries
  `kind: 'image'|'video'`; `CollectRequest.scope` is `image|video|post`.
- **`src/features/save-images/insta.ts`** — content-script-only DOM collection:
  `collectPostAtPoint`, `collectImageAtPoint`, `collectVideoAtPoint`,
  `collectPageImages`; `collectMediaIn` walks `img, video` in DOM order;
  `bestVideoUrl` prefers currentSrc→src→`<source>` and skips blob:/data:.
- **`src/features/save-images/download.ts`** — DOM-free helpers:
  `bestSrcsetUrl`, `bestImageUrl`, `imageExtension`, `mediaExtension`,
  `sanitizeSlug`, `buildFilename`, `slugFromUrl`.
- **`src/features/blocker/blocker.ts`** — reel-page redirects plus
  viewport-aware reel/sponsored feed filtering through a MutationObserver.
- **`src/features/floating-widget/widget.ts`** — in-page hover-expanding widget
  with download, enabled, quick-action, and feed-filter controls.
- **`src/background/index.ts`** — context menus (`image`, `video`, `post`
  scopes), collect→download orchestration, `srcUrl` fallback with `mediaType`
  kind detection, `chrome.downloads` queueing.
- **`src/content/index.ts`** — records last right-click point, routes collect
  requests to the right collector, wires widget controls to storage/background,
  honors the enabled toggle.

## Build wrappers

- **TypeScript build** — `typescript/Makefile` runs Vite twice
  (`ENTRY=content|background`, IIFE bundles in `typescript/.build`) and
  assembles `typescript/dist/v2` (MV2) + `typescript/dist/v3` (MV3). Packaging
  emits flat release artifacts as
  `download/@companion.instagram.com/browser-v{2,3}.{zip,xpi,crx}`.
- **Browser workspace** — `packages/extensions/browsers/Makefile` only delegates
  into `typescript/` and `swift/`.
- **Safari wrapper** — `swift/Makefile` refreshes the TypeScript build, copies
  `typescript/dist/v3` into generated `swift/Resources`, and runs the Xcode
  build. Do not edit generated `swift/Resources` files.

Dependency direction is artifact-based:
`typescript/src → typescript/dist/v3 → swift/Resources → Safari .appex/.app`.

---

## Packages

| Package                        | Role                                                      |
| ------------------------------ | --------------------------------------------------------- |
| `packages/extensions/browsers` | Companion extension (`@companion.instagram.com/browser`)  |
| `packages/landing`             | Next.js 16 static site (@companion.instagram.com/landing) |

## Extension data flow

```
right-click on instagram.com
  │ browser context menu (image | video | page)
  ▼
background/index.ts ──CollectRequest──► content/index.ts
                                              │ (last click point / page)
                                              │ insta.ts collectors
                                              ▼
                                   CollectResult { images[], slug }
                                              │ (srcUrl fallback w/ mediaType)
                                              ▼
                                   downloadImages(): mediaExtension(url)
                                   ?? kind fallback (jpg|mp4)
                                              ▼
                             chrome.downloads → Instagram/<slug>/NN.<ext>
```

## Collection internals (`features/save-images/insta.ts`)

- `collectMediaIn(root)` — single DOM-order pass over `img, video`; dedupes by
  URL; tags `kind`.
- Scopes: `image` → single best `<img>`; `video` → single `<video>`; `post` →
  post container (`article`/`li`/`[role=article]` or post-link ancestor); page →
  all post containers.
- `bestVideoUrl` — `currentSrc` → `src` → `<source src>`; http(s) only.
- `bestImageUrl` — largest-width `srcset` candidate → currentSrc → src.

## Key decisions

- **DOM-first collection:** no Instagram API calls — everything derives from
  rendered media elements, keeping host permissions minimal.
- **kind tagging:** `ImageItem.kind` lets the background pick the right
  extension fallback without re-parsing.
- **DOM-free download helpers:** `features/save-images/download.ts` is imported
  by the background (no DOM) and unit-tested directly.
- **Canonical assets:** `assets/branding/svg` is the single source;
  `sync-assets.sh` renders extension icons (16–128px) and landing assets
  (logo.png 512, og.png 1200×630, favicon.ico).

## Landing

Static export, `basePath/assetPrefix: /companion.instagram.com`; shared
byte-identical molecules; DaisyUI `instagram`/`instagram-dark` themes;
`lib/site.ts` + `lib/downloads.ts` (release artifact URLs).
