# Operations — instagram.com

## Build & package

```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm test && pnpm build   # workspace
cd packages/extensions/browsers
make build      # webpack → dist/v2 + dist/v3, then make build (zip/xpi)
make package    # + download/v{2,3}/instagram-downloader.{zip,xpi,crx}
```

## Assets

```bash
bash assets/svg-to-png.sh    # svg → png under assets/branding/png
bash assets/sync-assets.sh   # sync branding → landing + extension icons
```

Edit `assets/branding/svg/*` — never hand-edit generated PNGs/ICOs.

## Install

```bash
./scripts/install.sh [--chrome|--firefox|--legacy] [DEST]
./scripts/install-local.sh …   # build from this checkout
```

## Releases

Artifacts attach to GitHub Releases; `download/v{2,3}/
instagram-downloader.{zip,xpi,crx}` names are the contract shared by the
Makefile, install scripts, and `packages/landing/src/lib/downloads.ts`.

## Debugging

- Collection issues: load `dist/v3` unpacked, right-click posts, watch
  the content-script console (`[Insta:]`/`[Content:]`/`[Background:]`
  log prefixes).
- "No media collected": check the post container selectors in
  `insta.ts` against current instagram.com DOM.
- Video misses: confirm the `<video>` exposes an http(s) source
  (currentSrc/src/`<source>`); blob-only videos can't be downloaded.
- Landing: `pnpm --filter @instagram/landing dev` → `/instagram.com/`.
