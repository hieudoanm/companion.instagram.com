# 01 — Requirements

## Functional requirements

- **FR-1** Context menu "Download Instagram image" on `image` contexts — saves
  the best-resolution variant (largest `srcset` candidate).
- **FR-2** Context menu "Download Instagram video" on `video` contexts — saves
  the direct `<video>` source (currentSrc/src/`<source>`), skipping
  `blob:`/`data:` URLs.
- **FR-3** Context menu "Download media in this post" on page/image/video
  contexts — collects every image + video in the post container (or all posts on
  the page via the floating widget).
- **FR-4** Floating-widget "Download all media" sends `COLLECT_PAGE_ACTION` then
  `DOWNLOAD_ACTION`.
- **FR-5** Filenames: `Instagram/<slug>/NN.<ext>` with
  `conflictAction: 'uniquify'`; slug from the post permalink
  (`/p|/reel|/tv/<code>`), fallback `post`.
- **FR-6** Media detection: image extensions (jpg/png/webp/gif/avif) and video
  extensions (mp4/webm/mov/m4v); kind-aware fallback ext (`jpg`/`mp4`).
- **FR-7** Enabled toggle in `storage.sync['enabled']` checked by both
  background and content script.
- **FR-8** Dual MV2+MV3 builds from one Vite/TypeScript source; landing site
  with `/downloads` and install scripts.

## Non-functional requirements

- **NFR-1** `pnpm typecheck`/`lint`/`test`/`build` green; extension `make build`
  produces `typescript/dist/v2`+`typescript/dist/v3`; `make package`
  zip/xpi/crx.
- **NFR-2** Content script is DOM-only;
  `typescript/src/features/save-images/download.ts` stays DOM-free and
  side-effect-free.
- **NFR-3** Static export only for landing; `basePath: /instagram.com`.
- **NFR-4** Canonical icons live in `assets/branding/svg`; packages sync via
  `assets/sync-assets.sh` — never hand-edit generated PNGs.
