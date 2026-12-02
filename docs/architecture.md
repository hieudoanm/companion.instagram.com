# Architecture — instagram.com

## Packages

| Package                   | Role                                              |
| ------------------------- | ------------------------------------------------- |
| `packages/extensions/browsers` | Downloader extension (@instagram/browser)   |
| `packages/landing`        | Next.js 16 static site (@instagram/landing)       |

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

- `collectMediaIn(root)` — single DOM-order pass over `img, video`;
  dedupes by URL; tags `kind`.
- Scopes: `image` → single best `<img>`; `video` → single `<video>`;
  `post` → post container (`article`/`li`/`[role=article]` or post-link
  ancestor); page → all post containers.
- `bestVideoUrl` — `currentSrc` → `src` → `<source src>`; http(s) only.
- `bestImageUrl` — largest-width `srcset` candidate → currentSrc → src.

## Key decisions

- **DOM-first collection:** no Instagram API calls — everything derives
  from rendered media elements, keeping host permissions minimal.
- **kind tagging:** `ImageItem.kind` lets the background pick the right
  extension fallback without re-parsing.
- **DOM-free download lib:** `lib/download.ts` is imported by the
  background (no DOM) and unit-tested directly.
- **Canonical assets:** `assets/branding/svg` is the single source;
  `sync-assets.sh` renders extension icons (16–128px) and landing
  assets (logo.png 512, og.png 1200×630, favicon.ico).

## Landing

Static export, `basePath/assetPrefix: /instagram.com`; shared
byte-identical molecules; DaisyUI `instagram`/`instagram-dark` themes;
`lib/site.ts` + `lib/downloads.ts` (release artifact URLs).
