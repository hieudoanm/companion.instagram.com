# AGENTS.md — assets

Rules for working in `assets/`.

## Structure

- `branding/svg/*.svg` — canonical logo/OG/favicon sources (`logo.svg`,
  `og.svg`, `icon.svg`, `favicon.svg`)
- `branding/png/` — generated output (never edit PNGs directly)
- `demo/svg/`, `demo/png/`, `demo/gif/` — demo media sources and output
- `svg-to-png.sh`, `sync-assets.sh` — regeneration scripts

## Commands

```bash
./assets/svg-to-png.sh            # regenerate PNGs (requires rsvg-convert)
./assets/sync-assets.sh           # copy branding into packages/landing/public/
```

## Conventions

- SVGs are the sources of truth; PNGs are generated — after editing an SVG, run
  `svg-to-png.sh`, and `sync-assets.sh` too if it feeds the landing page.
- `og.svg` is 1280x640; `logo.svg`/`icon.svg`/`favicon.svg` are the marks — keep
  them visually consistent (Instagram glyph on brand gradient).
- `packages/extensions/browsers/typescript/public/icons/` renders the same mark
  — regenerate its PNGs when the mark changes.
- Keep demo media text matching real extension behaviour (image + video
  downloads from instagram.com posts/reels).

## Validation

Regenerated PNGs committed alongside the SVG change; landing page assets in sync
after `sync-assets.sh`.

## Brand mark

- The logo/favicon glyph must come from a **`react-icons/pi` (Phosphor) icon
  SVG** — the same icon set the landing page uses — not a hand-drawn path. Keep
  the existing background/stroke styling when swapping glyphs.
