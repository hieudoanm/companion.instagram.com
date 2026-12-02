# 06 — API Specification

`instagram.com` has no owned API — the contract is the extension's
internal message protocol and `chrome.downloads` usage.

## Message contract (`lib/messages.ts`)

- `COLLECT_AT_POINT_ACTION` `{x?, y?, scope?: 'image'|'video'|'post'}` →
  `CollectResult` (content script records the last `contextmenu` point
  when x/y absent).
- `COLLECT_PAGE_ACTION` → `CollectResult` for every post container.
- `DOWNLOAD_ACTION` `{images, slug}` → `{queued}`.

## Downloads

`chrome.downloads.download({url, filename, conflictAction:'uniquify',
saveAs:false})` — filenames `Instagram/<slug>/NN.<ext>`.

## Site routes

`/` (home), `/downloads` (artifacts + install), `/sitemap.xml`.
