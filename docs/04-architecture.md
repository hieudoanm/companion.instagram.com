# 04 — Architecture

- **`src/lib/messages.ts`** — message contract: `COLLECT_AT_POINT_ACTION`,
  `COLLECT_PAGE_ACTION`, `DOWNLOAD_ACTION`, `ENABLED_KEY`; `ImageItem` carries
  `kind: 'image'|'video'`; `CollectRequest.scope` is `image|video|post`.
- **`src/lib/insta.ts`** — content-script-only DOM collection:
  `collectPostAtPoint`, `collectImageAtPoint`, `collectVideoAtPoint`,
  `collectPageImages`; `collectMediaIn` walks `img, video` in DOM order;
  `bestVideoUrl` prefers currentSrc→src→`<source>` and skips blob:/data:.
- **`src/lib/download.ts`** — DOM-free helpers: `bestSrcsetUrl`, `bestImageUrl`,
  `imageExtension`, `mediaExtension`, `sanitizeSlug`, `buildFilename`,
  `slugFromUrl`.
- **`src/background.ts`** — context menus (`image`, `video`, `post` scopes),
  collect→download orchestration, `srcUrl` fallback with `mediaType` kind
  detection, `chrome.downloads` queueing.
- **`src/content.ts`** — records last right-click point, routes collect requests
  to the right collector, honors the enabled toggle.
- **`src/features/floating-widget/widget.ts`** — in-page hover-expanding widget
  with download, enabled, and feed-filter controls.
- **Build** — webpack → `dist/v2` (MV2) + `dist/v3` (MV3); Makefile →
  `download/v{2,3}/instagram-companion.{zip,xpi,crx}`.

---

## Packages

| Package                        | Role                                        |
| ------------------------------ | ------------------------------------------- |
| `packages/extensions/browsers` | Companion extension (`instagram-companion`) |
| `packages/landing`             | Next.js 16 static site (@instagram/landing) |

## Extension data flow

```
right-click on instagram.com
  │ browser context menu (image | video | page)
  ▼
background.ts ──CollectRequest──► content.ts (last click point / page)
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

## Collection internals (`insta.ts`)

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
- **DOM-free download lib:** `lib/download.ts` is imported by the background (no
  DOM) and unit-tested directly.
- **Canonical assets:** `assets/branding/svg` is the single source;
  `sync-assets.sh` renders extension icons (16–128px) and landing assets
  (logo.png 512, og.png 1200×630, favicon.ico).

## Landing

Static export, `basePath/assetPrefix: /instagram.com`; shared byte-identical
molecules; DaisyUI `instagram`/`instagram-dark` themes; `lib/site.ts` +
`lib/downloads.ts` (release artifact URLs).
