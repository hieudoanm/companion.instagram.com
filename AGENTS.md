# AGENTS.md — Instagram Companion

Personal Instagram tools: a static Next.js landing page with a downloads
section, plus **Instagram Companion** — an open-source browser extension that
saves images and videos from instagram.com posts via the right-click context
menu, and can block reel pages plus hide reel and sponsored posts in feeds.

## Structure

```text
companion.instagram.com/
├── packages/
│   ├── landing/                  # Next.js 16 static-export site → GitHub Pages
│   │   ├── src/app/              # routes: /, /downloads
│   │   ├── src/components/
│   │   │   └── molecules/        # shared Navbar/Hero/Features/CTA/Footer — byte-identical
│   │   └── public/               # favicon, logo, og.png, robots/llms/humans.txt
│   └── extensions/browsers/      # Instagram Companion extension workspace
│       ├── typescript/            # Vite + TypeScript web extension (MV2 + MV3)
│       └── swift/                 # Swift/Xcode Safari wrapper
├── assets/                       # canonical branding/demo asset sources
└── scripts/                      # install.sh / install-local.sh for the extension
```

## Commands

Run from the repo root (pnpm 12 + Node 26, Turborepo):

```bash
pnpm install
pnpm dev            # turbo dev (landing on :3000)
pnpm build          # turbo build → packages/landing/out/
pnpm typecheck      # tsc --noEmit per package
pnpm lint           # eslint per package
pnpm test           # vitest per package
pnpm format         # prettier --write
```

Extension specifics (`packages/extensions/browsers`):

```bash
make -C packages/extensions/browsers build     # Vite → typescript/dist/v2 + dist/v3
make -C packages/extensions/browsers package   # + download/@companion.instagram.com/browser-v{2,3}.{zip,xpi,crx}
make -C packages/extensions/browsers safari    # macOS Swift/Xcode wrapper package
make -C packages/extensions/browsers lint-check# eslint without --fix
```

Release asset names are `@companion.instagram.com/browser-v{2,3}.{zip,xpi,crx}`
— keep `packages/landing/src/lib/downloads.ts` in sync.

Install the extension:

```bash
./scripts/install.sh [--chrome|--firefox|--legacy|--all] [DEST]   # prebuilt release artifacts
./scripts/install-local.sh [--chrome|--firefox|--legacy|--all] [DEST]  # builds from this checkout
```

## Conventions

- **Static export only.** `output: "export"` stays in `next.config.ts`; no
  server features, API routes, or client data fetching. Everything prerenders
  into `out/`.
- **`basePath`/`assetPrefix` are `/companion.instagram.com`** in production;
  `next/link` and metadata handle it, raw asset URLs must include it.
- **Shared molecules are byte-identical** across `hieudoanm/*/packages/landing`
  repos — never fork `Navbar`, `Hero`, `Features`, `CTA`, `Footer`,
  `SectionHead`, `Terminal`, `ThemeToggle`; pass content via props.
- **Themes** are `instagram` / `instagram-dark` via DaisyUI; Inter via
  `next/font`.
- **Manifests stay in sync.** `typescript/public/manifest/v2|v3` must keep the
  same name, version, icons, and `browser_specific_settings.gecko.id`.
- **Content scripts stay scoped** to `instagram.com` / `www.instagram.com`; do
  not widen host permissions. The extension makes no network requests outside
  `chrome.downloads`.
- **Honesty in copy.** Do not claim Instagram features the public API cannot
  provide; document gaps explicitly.

## Git hooks

- Husky hooks: `pre-commit` runs lint-staged (Prettier on staged
  JS/TS/JSON/Markdown/CSS/YAML), `commit-msg` enforces Conventional Commits via
  commitlint — `type(scope): subject`, lower-case imperative.
- Do not commit `out/`, `.next/`, `node_modules/`, `dist/`, `download/`, or
  coverage output.

## Validation

- [ ] `pnpm typecheck`, `pnpm lint`, and relevant `pnpm test` pass
- [ ] `pnpm build` succeeds and new routes appear as static entries
- [ ] No changes to byte-identical shared molecules
- [ ] Minimal diffs — no unrelated formatting churn
