---
title: Quickstart
order: 1
---

# Quickstart

## Install the extension

Grab a package from the
[downloads](https://hieudoanm.github.io/companion.instagram.com/downloads/)
page, or run the install script:

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/companion.instagram.com/master/scripts/install.sh | bash
```

The script detects your browser and installs the right build — Chromium MV3
(`.crx`/`.zip`) or Firefox (`.xpi`). See [installation](installation.md) for the
manual path.

## Download your first image

1. Open any post on [instagram.com](https://www.instagram.com).
2. Right-click an image → **Download Instagram image**.
3. The file lands in `Downloads/Instagram/<post>/` as `01.jpg` — at the largest
   resolution the page offers, not the thumbnail.

Right-click a video or reel → **Download Instagram video** for the direct
MP4/WebM source. Right-click anywhere else in a post → **Download media in this
post** collects every image and video in it at once.

## Turn it off

Hover the floating circle at the top-right of instagram.com and uncheck
**Enabled** — context-menu and widget downloads are blocked until you re-enable
it. The setting syncs across devices via `storage.sync`.
