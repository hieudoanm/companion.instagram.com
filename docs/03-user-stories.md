# 03 — User Stories

- **As an Instagram user**, I want to right-click a photo and get the
  full-resolution file. *Acceptance:* "Download Instagram image" queues
  the largest srcset variant to `Instagram/<slug>/01.jpg`.
- **As a reel viewer**, I want to save the video file. *Acceptance:
  "Download Instagram video" produces an `.mp4` (or detected ext).
- **As a saver of carousels**, I want one click for every image+video in
  the post. *Acceptance:* "Download media in this post" queues all items.
- **As a power user**, I want the popup to grab all media on the page.
  *Acceptance:* button → `COLLECT_PAGE_ACTION` → downloads.
- **As a maintainer**, I want icons generated from `assets/` so branding
  stays consistent. *Acceptance:* `sync-assets.sh` refreshes both packages.
