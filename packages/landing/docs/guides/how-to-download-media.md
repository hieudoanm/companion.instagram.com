---
title: How to download media
order: 10
---

# How to download media

The extension adds three entries to the right-click menu on instagram.com, plus
a hover-expanding floating widget for bulk downloads and settings.

## Download one image

Right-click any image — feed post, carousel slide, profile picture, story, or DM
attachment → **Download Instagram image**.

The collector picks the post container the image belongs to, gathers every image
URL inside it, and downloads them numbered `01.jpg`, `02.jpg`, …

For images the extension parses the `srcset` attribute and selects the **largest
candidate**, so you get the full-resolution file rather than the thumbnail the
page renders.

## Download one video

Right-click a video or reel → **Download Instagram video**. The extension grabs
the direct MP4/WebM source URL instead of a compressed preview.

## Download a whole post

Right-click anywhere in a post — the card background, whitespace, or any media →
**Download media in this post**. The content script finds the closest
`article`/`li`/`[role="article"]` container, dedupes the media inside it (images
_and_ videos), and queues everything.

This also works on profile grid tiles: right-click a thumbnail that opens a post
and the post's full media set is collected.

## Download everything on the page

Hover the floating circle at the top-right of instagram.com and click **Download
all media**. Every rendered post/article is scanned and queued at once. Large
feeds take a moment — watch the browser's download shelf.

## Where files go

```
Downloads/Instagram/<post-shortcode>/01.jpg
Downloads/Instagram/<post-shortcode>/02.mp4
Downloads/Instagram/post/03.jpg        # when no shortcode is found
```

- The folder name is the `/p/`, `/reel/`, or `/tv/` shortcode from the post URL;
  `post` is the fallback.
- Instagram CDN URLs often lack a file extension — `jpg` is assumed unless the
  URL says otherwise.
- `conflictAction: 'uniquify'` means re-downloading never overwrites —
  duplicates get ` 1`, ` 2` suffixes.

## Enable / disable

The widget's **Enabled** toggle controls everything: context-menu downloads and
widget downloads both check `storage.sync.enabled` (default **on**) before doing
any work. The setting syncs across browsers where the extension is installed.
