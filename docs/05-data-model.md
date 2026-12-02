# 05 — Data Model

- **`ImageItem`** — `{ url, alt?, kind?: 'image'|'video' }`; `kind` drives
  the extension fallback (`jpg` vs `mp4`) when the URL lacks one.
- **`CollectResult`** — `{ images: ImageItem[], slug }`; `images` holds
  mixed media in DOM order.
- **Slug** — post shortcode from `/p|/reel|/tv/<code>` permalinks;
  `sanitizeSlug` strips to `[a-zA-Z0-9._-]` (≤80 chars), fallback `post`.
- **Filename** — `Instagram/<slug>/<NN>.<ext>`; index is 1-based padded
  to 2 digits; `uniquify` handles collisions.
- **Settings** — `storage.sync['enabled']` (default true).
- **Assets** — canonical SVGs in `assets/branding/svg/`; rendered PNGs
  are generated artifacts.
