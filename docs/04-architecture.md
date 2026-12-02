# 04 — Architecture

See [`architecture.md`](architecture.md) for details.

- **`src/lib/messages.ts`** — message contract: `COLLECT_AT_POINT_ACTION`,
  `COLLECT_PAGE_ACTION`, `DOWNLOAD_ACTION`, `ENABLED_KEY`; `ImageItem`
  carries `kind: 'image'|'video'`; `CollectRequest.scope` is
  `image|video|post`.
- **`src/lib/insta.ts`** — content-script-only DOM collection:
  `collectPostAtPoint`, `collectImageAtPoint`, `collectVideoAtPoint`,
  `collectPageImages`; `collectMediaIn` walks `img, video` in DOM order;
  `bestVideoUrl` prefers currentSrc→src→`<source>` and skips blob:/data:.
- **`src/lib/download.ts`** — DOM-free helpers: `bestSrcsetUrl`,
  `bestImageUrl`, `imageExtension`, `mediaExtension`, `sanitizeSlug`,
  `buildFilename`, `slugFromUrl`.
- **`src/background.ts`** — context menus (`image`, `video`,
  `post` scopes), collect→download orchestration, `srcUrl` fallback with
  `mediaType` kind detection, `chrome.downloads` queueing.
- **`src/content.ts`** — records last right-click point, routes collect
  requests to the right collector, honors the enabled toggle.
- **`src/popup.ts` + `public/popup.html`** — toolbar popup with
  "download all media on page".
- **Build** — webpack → `dist/v2` (MV2) + `dist/v3` (MV3); Makefile →
  `download/v{2,3}/instagram-downloader.{zip,xpi,crx}`.
