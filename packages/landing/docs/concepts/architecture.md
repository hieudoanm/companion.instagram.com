---
title: Architecture
order: 20
---

# Architecture

Instagram Companion is a small Manifest V3/V2 extension — two entries plus an
in-page control widget, one shared message protocol, no build-time framework.

## Entries

| Entry        | Role                                                                                                                 |
| ------------ | -------------------------------------------------------------------------------------------------------------------- |
| `background` | Service worker: registers context menus, forwards collect requests, queues `chrome.downloads`                        |
| `content`    | Runs only on instagram.com: tracks right-click position, collects media URLs from the DOM, honors the enabled toggle |
| `widget`     | In-page UI: quick actions, enable/feed-filter toggles (`storage.sync`) + "download all media" button                 |

## Message flow

```
right-click ──► background (contextMenus.onClicked)
                  │  IG_COLLECT_AT_POINT / IG_COLLECT_PAGE
                  ▼
               content script (instagram.com tab)
                  │  walks DOM → { images: [{url, kind}], slug }
                  ▼
               background → chrome.downloads.download()
                  │  Instagram/<slug>/NN.<ext>, conflictAction: uniquify
                  ▼
               ~/Downloads/Instagram/…
```

All actions are constants in `shared/messages.ts` — background, content, and the
widget import them; there are no string-literal action names.

## DOM collection (`features/save-images/insta.ts`)

- `elementFromPoint` (or the recorded right-click position) → closest `article`
  / `li` / `[role="article"]` post container.
- Collects deduped `<img>`/`<video>`/`<source>` URLs inside the container.
- Post slug comes from the `/p|reel|tv/<shortcode>` URL pattern.

`download.ts` is the pure half — `srcset` parsing, largest-URL selection,
extension detection, filename building — kept DOM-free so it runs in the
background and is unit-tested under vitest/jsdom.

## Builds

One TypeScript source, webpack dual build: `dist/v3` (MV3) and `dist/v2` (MV2
for legacy Firefox). `make package` emits
`instagram-companion-v{2,3}.{zip,xpi,crx}`; `make lint` runs `web-ext lint` on
both.

## Permissions surface

- Host permissions: `instagram.com` / `*.instagram.com` only.
- APIs used: `contextMenus`, `downloads`, `storage`, `tabs` (message routing),
  `scripting`-free — no remote code, no network calls of its own. The only
  network traffic is the browser fetching the Instagram CDN URLs you chose to
  save.
