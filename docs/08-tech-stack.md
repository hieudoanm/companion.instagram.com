# 08 — Tech Stack

| Layer        | Technology                                                 |
| ------------ | ---------------------------------------------------------- |
| Extension    | TypeScript, webpack, WebExtension MV2 + MV3                |
| DOM          | Content script on instagram.com only                       |
| Downloads    | `chrome.downloads` API                                     |
| Landing      | Next.js 16 App Router, React, TS                           |
| Styling      | Tailwind CSS 4 + DaisyUI 5 (`instagram` themes)            |
| Icons/assets | Canonical SVG in `assets/` → rsvg-convert/magick           |
| Monorepo     | pnpm workspaces + Turborepo, Node 26, pnpm 12              |
| Tests        | Vitest + jsdom                                             |
| CI/Deploy    | GitHub Actions → GitHub Pages (`/companion.instagram.com`) |
