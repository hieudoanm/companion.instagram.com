# 02 — Features

## Extension

| Feature         | Trigger                      | Description                                                         |
| --------------- | ---------------------------- | ------------------------------------------------------------------- |
| Image download  | right-click image            | Best srcset variant → `Instagram/<slug>/NN.jpg`                     |
| Video download  | right-click video            | Direct video source → `.mp4`/`.webm`/…                              |
| Post media      | right-click → "in this post" | All images+videos in carousel                                       |
| Page media      | widget button                | Every post/article on the page                                      |
| Smart filenames | —                            | Post shortcode dirs, numbered files                                 |
| Enabled toggle  | widget/settings              | `storage.sync['enabled']` gate                                      |
| Block reels     | widget toggle                | Blocks reel pages and feed reels (`storage.sync['blockReels']`)     |
| Hide sponsored  | widget toggle                | Hides "Sponsored"-labelled posts (`storage.sync['blockSponsored']`) |
| Dual manifests  | —                            | MV2 (Firefox) + MV3 (Chromium)                                      |

## Site & assets

| Feature    | Description                                                      |
| ---------- | ---------------------------------------------------------------- |
| Landing    | Next.js static site: `/`, `/downloads`                           |
| Branding   | `assets/branding/svg` → PNG/ICO via scripts                      |
| Installers | `scripts/install.sh`, `install-local.sh`                         |
| Artifacts  | `download/@companion.instagram.com/browser-v{2,3}.{zip,xpi,crx}` |
