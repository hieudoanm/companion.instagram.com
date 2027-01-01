# @companion.instagram.com/landing

Static landing site for
[instagram.com](https://hieudoanm.github.io/companion.instagram.com/) — promotes
the Instagram Companion browser extension and hosts the downloads page.

Next.js 16 App Router, static export (`output: "export"`), Tailwind CSS v4 +
DaisyUI 5, deployed to GitHub Pages under `/companion.instagram.com/`.

## Commands

```bash
pnpm install
pnpm dev        # dev server on :3000
pnpm build      # static export → out/
pnpm lint
pnpm typecheck
pnpm test       # vitest
```

## Routes

- `/` — product page (hero, features, CTA)
- `/downloads/` — extension artifacts for Chromium (MV3) and Firefox (MV2/MV3)
- `/sitemap.xml` — generated from `src/app/sitemap.ts`
