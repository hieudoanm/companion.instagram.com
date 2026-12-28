---
title: Installation
order: 2
---

# Installation

Instagram Companion ships two manifest builds from the same source: **MV3** for
modern browsers and **MV2** for legacy Firefox.

## Install script (recommended)

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/companion.instagram.com/master/scripts/install.sh | bash
```

Flags: `--chrome`, `--firefox`, `--legacy`, `--all`, and an optional destination
directory. The script downloads the matching artifact from the
[latest release](https://github.com/hieudoanm/companion.instagram.com/releases/latest).

## Chromium (Chrome, Edge, Brave…)

Two options from the
[downloads](https://hieudoanm.github.io/companion.instagram.com/downloads/)
page:

- **`.crx`** — drag onto `chrome://extensions` (Developer mode on), or
- **`.zip`** — `chrome://extensions` → Developer mode → **Load unpacked** →
  select the unzipped folder.

## Firefox

- **`.xpi`** — open the file; Firefox installs it directly (recommended, MV3).
- **`.zip` (MV2)** — `about:debugging` → **This Firefox** → **Load Temporary
  Add-on** → pick `manifest.json` inside the unzipped folder. Temporary add-ons
  are removed on restart.

For permanent MV2 installation see
[how to install manually](../guides/how-to-install-manually.md).

## Building from source

```sh
git clone https://github.com/hieudoanm/companion.instagram.com
cd companion.instagram.com
pnpm install
cd packages/extensions/browsers
make build    # produces typescript/dist/v2 + typescript/dist/v3
```

Load `typescript/dist/v3` (Chromium/Firefox MV3) or `typescript/dist/v2`
(legacy) unpacked as above. `make package` produces the `.zip`/`.xpi`/`.crx`
artifacts.
