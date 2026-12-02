# instagram.com

Personal Instagram stats, insights, and tools — a static Next.js landing
page plus browser extensions, in the same layout as the sibling
`chess.com` repository.

## Repository layout

```text
instagram.com/
├── packages/
│   ├── landing/                  # Next.js static-export site → GitHub Pages
│   └── extensions/
│       └── browsers/             # browser extensions
├── assets/                       # canonical branding/demo asset sources
├── scripts/                      # install helpers
└── mars/                         # executable .mars notebooks (when added)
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

## Conventions

- Static export only for the landing package (`output: "export"`).
- Canonical images live in `assets/`; `assets/svg-to-png.sh` renders PNGs and
  `assets/sync-assets.sh` publishes branding into `packages/landing/public/`.
- Husky hooks: `pre-commit` runs lint-staged (Prettier), `commit-msg`
  enforces Conventional Commits via commitlint.
- Do not commit `out/`, `.next/`, `node_modules/`, or generated payloads.
