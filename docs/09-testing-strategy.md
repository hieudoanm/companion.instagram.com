# 09 — Testing Strategy

- **Unit tests** — `lib/download.test.ts` (srcset parsing, extensions,
  filename/slug builders) and `lib/insta.test.ts` (collection: dedupe,
  hidden/empty skips, video `<source>`/blob handling, DOM order, point/post/page
  scopes) under jsdom with stubbed rects.
- **Type/lint gates** — `pnpm typecheck`, `pnpm lint` per package.
- **Build verification** — `pnpm build` (webpack dist + landing export),
  `make package` artifacts.
- **Manual** — load `dist/v3` unpacked on instagram.com; verify each
  context-menu scope and the floating-widget flow.
- **Acceptance:** workspace
  `pnpm typecheck && pnpm lint && pnpm test && pnpm build` green.
