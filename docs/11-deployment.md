# 11 — Deployment

- **Extension:** `make package` →
  `download/@companion.instagram.com/browser-v{2,3}.{zip,xpi,crx}` attached to
  GitHub Releases; `scripts/install.sh` resolves them (`install-local.sh` builds
  from source).
- **Landing:** `pnpm build` → `packages/landing/out` → GitHub Pages at
  `https://hieudoanm.github.io/companion.instagram.com/`
  (`basePath: /instagram.com`).
- **CI:** `.github/workflows/ci.yaml` — checks on push/PR, extension artifact
  job, Pages deploy on `master`.
- **Assets:** regenerate via `assets/svg-to-png.sh` + `assets/sync-assets.sh` —
  never hand-edit rendered PNGs/ICOs.
