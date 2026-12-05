# 00 — Overview

Product vision and scope for `companion.instagram.com`.

- **What it is:** an Instagram media downloader — a WebExtension that
  collects images _and_ videos from instagram.com posts and saves them
  via `chrome.downloads`, plus a Next.js static landing site.
- **Why it exists:** Instagram doesn't offer a save-media affordance;
  the extension adds a right-click path to the highest-quality sources.
- **Surfaces:** `packages/extensions/browsers` (webpack → `dist/v2` MV2 +
  `dist/v3` MV3, zip/xpi/crx artifacts), `packages/landing` (Next.js
  static export → `/companion.instagram.com` on GitHub Pages), `assets/` canonical
  branding, `scripts/install*.sh`.
- **Scope boundary:** host permissions stay scoped to
  `instagram.com`/`www.instagram.com`; downloads only — no uploads, no
  API scraping, no credential handling.
