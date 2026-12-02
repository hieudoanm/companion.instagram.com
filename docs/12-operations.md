# 12 — Operations

See [`operations.md`](operations.md) for the runbook.

- **Instagram DOM drift:** selectors (`article`, `a[href*="/p/"]`,
  `img`/`video`) are the fragile surface — collection degrades to "no
  media" rather than breaking the page; update `insta.ts` selectors when
  IG restructures.
- **Video URL availability:** `blob:`/`data:` sources can't be fetched —
  `bestVideoUrl` skips them; if IG moves to blob-only playback, fallback
  is the `srcUrl` menu path (still blob-bound — documented limitation).
- **Artifact naming:** `instagram-downloader-v{2,3}` names are shared by
  the Makefile, install scripts, and landing `lib/downloads.ts`.
- **Branding:** edit `assets/branding/svg/*`, run `sync-assets.sh`;
  rendered PNGs/ICOs are generated artifacts.
- **Rollback:** Pages redeploys from `master`; extension users pin
  releases.
