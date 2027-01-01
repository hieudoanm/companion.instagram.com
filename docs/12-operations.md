# 12 — Operations

- **Instagram DOM drift:** selectors (`article`, `a[href*="/p/"]`,
  `img`/`video`) are the fragile surface — collection degrades to "no media"
  rather than breaking the page; update `insta.ts` selectors when IG
  restructures.
- **Video URL availability:** `blob:`/`data:` sources can't be fetched —
  `bestVideoUrl` skips them; if IG moves to blob-only playback, fallback is the
  `srcUrl` menu path (still blob-bound — documented limitation).
- **Artifact naming:** `@companion.instagram.com/browser-v{2,3}` names are
  shared by the Makefile, install scripts, and landing `lib/downloads.ts`.
- **Branding:** edit `assets/branding/svg/*`, run `sync-assets.sh`; rendered
  PNGs/ICOs are generated artifacts.
- **Rollback:** Pages redeploys from `master`; extension users pin releases.

---

## Build & package

```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm test && pnpm build   # workspace
cd packages/extensions/browsers
make build      # Vite → typescript/dist/v2 + typescript/dist/v3
make package    # + download/@companion.instagram.com/browser-v{2,3}.{zip,xpi,crx}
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

Artifacts attach to GitHub Releases;
`download/@companion.instagram.com/browser-v{2,3}.{zip,xpi,crx}` names are the
contract shared by the Makefile, install scripts, and
`packages/landing/src/lib/downloads.ts`.

## Debugging

- Collection issues: load `typescript/dist/v3` unpacked, right-click posts,
  watch the content-script console (`[Insta:]`/`[Content:]`/`[Background:]` log
  prefixes).
- "No media collected": check the post container selectors in `insta.ts` against
  current instagram.com DOM.
- Video misses: confirm the `<video>` exposes an http(s) source
  (currentSrc/src/`<source>`); blob-only videos can't be downloaded.
- Landing: `pnpm --filter @companion.instagram.com/landing dev` →
  `/companion.instagram.com/`.
