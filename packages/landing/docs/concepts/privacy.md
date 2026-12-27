---
title: Privacy
order: 21
---

# Privacy

Instagram Companion is local-only by design.

## What it does

- Adds context-menu items and an in-page floating widget on instagram.com.
- Reads image/video URLs from the DOM of pages you are already viewing.
- Passes those URLs to `chrome.downloads`, which fetches them with your normal
  browser session — the same request Instagram's own UI would make.

## What it does not do

- **No telemetry, analytics, or tracking** — there are no network calls made by
  the extension itself.
- **No account access** — it never calls the Instagram API, never reads cookies,
  never touches your session beyond what the page already loaded.
- **No uploads** — nothing leaves your machine except the download requests you
  explicitly trigger.
- **No broad permissions** — host access is scoped to
  `instagram.com`/`www.instagram.com`; it cannot see or modify any other site.

## Data stored

Three `storage.sync` booleans — `enabled`, `blockReels`, and `blockSponsored`
(all default `true`) — so the widget toggles persist and sync across your
browsers. That's the entire local footprint; there are no caches, databases, or
history files.

## Downloads folder

Files land in `Downloads/Instagram/<post>/` grouped by post shortcode. Deleting
that folder removes everything the extension ever saved — there is no secondary
copy or index.
