const IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|gif|avif)(?:[?#].*)?$/i;
const VIDEO_EXTENSIONS = /\.(mp4|webm|mov|m4v)(?:[?#].*)?$/i;

/**
 * Parse an HTML `srcset` attribute and return the candidate with the
 * largest width descriptor (falling back to the last candidate, which is
 * conventionally the biggest). Candidates without descriptors sort last.
 */
export const bestSrcsetUrl = (srcset: string | null | undefined): string => {
  if (!srcset) return '';

  let best = '';
  let bestWidth = -1;
  let last = '';

  for (const candidate of srcset.split(',')) {
    const parts = candidate.trim().split(/\s+/);
    const url = parts[0];
    if (!url) continue;
    last = url;

    const descriptor = parts[1] ?? '';
    const widthMatch = /^(\d+(?:\.\d+)?)w$/.exec(descriptor);
    const width = widthMatch ? Number(widthMatch[1]) : -1;

    if (width > bestWidth) {
      best = url;
      bestWidth = width;
    }
  }

  // No width descriptors (e.g. `1x, 2x`) — the last candidate is
  // conventionally the largest.
  return bestWidth >= 0 ? best : last;
};

/**
 * Pick the highest-resolution URL for an image element: the best `srcset`
 * candidate wins, then `currentSrc`, then `src`.
 */
export const bestImageUrl = (img: {
  src?: string;
  srcset?: string;
  currentSrc?: string;
}): string => {
  return bestSrcsetUrl(img.srcset) || img.currentSrc || img.src || '';
};

/** Extract a file extension from a URL path, or null when absent. */
export const imageExtension = (url: string): string | null => {
  try {
    const { pathname } = new URL(url);
    const match = IMAGE_EXTENSIONS.exec(pathname);
    return match ? match[1].toLowerCase() : null;
  } catch {
    return null;
  }
};

/** Image or video extension from a URL path — Instagram CDN URLs often carry one. */
export const mediaExtension = (url: string): string | null => {
  try {
    const { pathname } = new URL(url);
    const match =
      IMAGE_EXTENSIONS.exec(pathname) ?? VIDEO_EXTENSIONS.exec(pathname);
    return match ? match[1].toLowerCase() : null;
  } catch {
    return null;
  }
};

/** Strip characters that are unsafe or ugly in download filenames. */
export const sanitizeSlug = (slug: string): string => {
  const cleaned = slug
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || 'post';
};

/**
 * Build a chrome.downloads filename. Instagram CDN URLs often carry no
 * extension, so the caller passes the detected extension or the default.
 */
export const buildFilename = (
  slug: string,
  index: number,
  ext: string | null
): string => {
  const safeSlug = sanitizeSlug(slug);
  const suffix = ext ? `.${ext}` : '';
  return `Instagram/${safeSlug}/${String(index + 1).padStart(2, '0')}${suffix}`;
};

/** Derive a short post identifier from a /p/, /reel/ or /tv/ URL. */
export const slugFromUrl = (url: string | null | undefined): string => {
  if (!url) return '';
  const match = /\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/.exec(url);
  return match ? match[1] : '';
};
