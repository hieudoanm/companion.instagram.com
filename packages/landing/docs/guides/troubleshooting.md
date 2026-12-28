---
title: Troubleshooting
order: 12
---

# Troubleshooting

## The context menu entries don't appear

- **Wrong site** — the extension only runs on `instagram.com` and
  `www.instagram.com`. Menu items are registered with `documentUrlPatterns`, so
  they never show on other sites.
- **Extension disabled** — hover the floating widget and check **Enabled**.
- **Browser mismatch** — make sure you loaded the build for your browser
  (`typescript/dist/v3` for Chromium/Firefox MV3, `typescript/dist/v2` for
  legacy).
- **Page needs a reload** — content scripts inject at page load; refresh
  instagram.com after installing or updating.

## Right-click does nothing / wrong item fires

Context-menu clicks carry **no coordinates** — the extension records the last
`contextmenu` event position in the content script and uses it as the fallback.
If you right-clicked, moved the mouse, then picked a menu item, the recorded
position may point at different media. Right-click directly on the target and
pick the item immediately.

## Downloads are low-resolution

For images the extension picks the largest `srcset` candidate. If the result
still looks small, Instagram may be serving a single-size image for that post
type (common on some story/DM attachments) — there is no larger variant to
fetch.

For videos, the extension takes the direct media source the page exposes; if
Instagram only embeds a preview for that surface, that's what you get.

## Videos download as `.jpg` or won't save

Instagram CDN URLs frequently have **no file extension**. The downloader assumes
`jpg` in that case, so a video saved through the _image_ flow can land as
`NN.jpg` containing video data — rename it to `.mp4`. Using **Download Instagram
video** or **Download media in this post** avoids this, since those flows tag
items `kind: 'video'`.

## Downloads land in the wrong folder / get weird names

Files are grouped as `Instagram/<shortcode>/NN.<ext>`. If the folder is
`Instagram/post/`, the post URL had no `/p/`, `/reel/`, or `/tv/` shortcode —
typical for profile grids or explore pages. This is expected.

## Firefox temporary add-on disappeared

`about:debugging` temporary add-ons are removed on browser restart — that's
browser policy, not a bug. Install the `.xpi` for a permanent MV3 add-on, or use
the MV2 `.zip` with a permanent-install workaround.

## Still stuck?

Open `chrome://extensions` → Instagram Companion → **service worker** (inspect)
for background logs, or the page console on instagram.com for content-script
logs. The extension ships a tagged logger (`Background:`, `Content:`) — errors
there usually name the failing step.
