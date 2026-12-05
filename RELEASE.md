## Instagram tools — latest build

A free, open-source browser extension that adds "Download Instagram image"
and "Download Instagram video" options to the right-click context menu on
instagram.com, saving the highest-quality version of any media — photos,
reels and story media — straight to your downloads folder. No account, no
telemetry.

### Downloads

| Browser                | Assets                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Chromium (MV3)         | [instagram-downloader-v3.crx](https://github.com/hieudoanm/companion.instagram.com/releases/latest/download/instagram-downloader-v3.crx) · [instagram-downloader-v3.zip](https://github.com/hieudoanm/companion.instagram.com/releases/latest/download/instagram-downloader-v3.zip) · [instagram-downloader-v3.xpi](https://github.com/hieudoanm/companion.instagram.com/releases/latest/download/instagram-downloader-v3.xpi) |
| Firefox / legacy (MV2) | [instagram-downloader-v2.zip](https://github.com/hieudoanm/companion.instagram.com/releases/latest/download/instagram-downloader-v2.zip)                                                                                                                                                                                                                                                                                       |

Or install from the command line:

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/companion.instagram.com/master/scripts/install.sh | bash
# flags: --chrome (default) | --firefox | --legacy | --all
```

### Install

- **Chrome/Edge/Brave** — drag `instagram-downloader-v3.crx` onto
  `chrome://extensions`, or unzip `instagram-downloader-v3.zip` and
  _Load unpacked_.
- **Firefox** — open `about:debugging` → _This Firefox_ → _Load Temporary
  Add-on_ → pick `instagram-downloader-v3.xpi` (or `-v2.zip` for legacy).

### Links

- [Landing site & docs](https://hieudoanm.github.io/companion.instagram.com/)
- [Source](https://github.com/hieudoanm/companion.instagram.com/tree/master/packages/extensions/browsers)
