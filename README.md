# Instagram Companion

[![CI](https://github.com/hieudoanm/companion.instagram.com/actions/workflows/ci.yaml/badge.svg)](https://github.com/hieudoanm/companion.instagram.com/actions/workflows/ci.yaml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Instagram Companion — a browser extension that saves images and videos from
instagram.com posts via the right-click context menu, plus a static Next.js
landing page with a downloads section.

## Screenshots

![Landing](packages/landing/screenshots/00-home.png)

|                                                             |     |
| ----------------------------------------------------------- | --- |
| ![Downloads](packages/landing/screenshots/01-downloads.png) |     |

## Repository layout

```text
instagram.com/
├── packages/
│   ├── landing/                  # Next.js static-export site → GitHub Pages
│   └── extensions/
│       └── browsers/             # Instagram Companion workspace
│           ├── typescript/        # Vite + TypeScript web extension (MV2 + MV3)
│           └── swift/             # Swift/Xcode Safari wrapper
├── assets/                       # canonical branding/demo asset sources
└── scripts/                      # install.sh / install-local.sh for the extension
```

## Commands

Run from the repo root (pnpm 12 + Node 26, Turborepo):

```bash
pnpm install
pnpm dev            # turbo dev
pnpm build          # turbo build
pnpm typecheck      # tsc --noEmit per package
pnpm lint           # eslint per package
pnpm test           # vitest per package
pnpm format         # prettier --write
```

Extension specifics: see `packages/extensions/browsers/README.md` and
`packages/extensions/browsers/AGENTS.md`.

## Conventions

- Static export only for the landing package (`output: "export"`).
- `basePath`/`assetPrefix` are `/companion.instagram.com` in production builds.
- Canonical images live in `assets/`; `assets/svg-to-png.sh` renders PNGs and
  `assets/sync-assets.sh` publishes branding into `packages/landing/public/`.
- Husky hooks: `pre-commit` runs lint-staged (Prettier), `commit-msg` enforces
  Conventional Commits via commitlint.
- Do not commit `out/`, `.next/`, `node_modules/`, `dist/`, `download/`, or
  generated payloads.

## License

[MIT](LICENSE)
