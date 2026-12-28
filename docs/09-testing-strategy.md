# 09 — Testing Strategy

- **Unit tests** —
  `typescript/src/features/save-images/__tests__/download.test.ts` (srcset
  parsing, extensions, filename/slug builders) and
  `typescript/src/features/save-images/__tests__/insta.test.ts` (collection:
  dedupe, hidden/empty skips, video `<source>`/blob handling, DOM order,
  point/post/page scopes) under jsdom with stubbed rects.
- **Type/lint gates** — `pnpm typecheck`, `pnpm lint` per package.
- **Build verification** — `make -C packages/extensions/browsers build` (Vite
  dist), `pnpm build` (landing export), and `make package` artifacts.
- **Manual** — load `typescript/dist/v3` unpacked on instagram.com; verify each
  context-menu scope and the floating-widget flow.
- **Acceptance:** workspace
  `pnpm typecheck && pnpm lint && pnpm test && pnpm build` green.
