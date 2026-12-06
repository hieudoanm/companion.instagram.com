// Feed blocker: hides reel and sponsored posts from instagram.com surfaces.
// Content-script only — touches `document`/`location`.

export interface FeedFilterFlags {
  reels: boolean;
  sponsored: boolean;
}

export const BLOCKED_ATTR = 'data-ig-companion-blocked';

// Single-post and reel detail pages must stay viewable — blocking there
// would blank the page the user explicitly opened.
const SKIP_PATH = /(^|\/)(p|reel|reels|tv)(\/|$)/;

export const isFeedPage = (pathname: string): boolean =>
  !SKIP_PATH.test(pathname);

const hasSponsoredLabel = (article: Element): boolean => {
  for (const el of article.querySelectorAll('span, div, a')) {
    if ((el.textContent ?? '').trim().toLowerCase() === 'sponsored') {
      return true;
    }
  }
  return false;
};

const isReel = (article: Element): boolean =>
  article.querySelector('video') !== null ||
  article.querySelector('a[href*="/reel/"]') !== null;

const isSponsored = (article: Element): boolean => hasSponsoredLabel(article);

const articlesIn = (root: ParentNode): Element[] => {
  if (root instanceof Element && root.tagName === 'ARTICLE') {
    return [root];
  }
  return [...root.querySelectorAll('article')];
};

const setBlocked = (article: Element, kind: string | null): void => {
  const el = article as HTMLElement;
  if (kind) {
    article.setAttribute(BLOCKED_ATTR, kind);
    el.style.display = 'none';
  } else {
    article.removeAttribute(BLOCKED_ATTR);
    el.style.display = '';
  }
};

/**
 * Hide every feed article matching the enabled filters and restore any that
 * no longer match (flags flipped off, DOM recycled). Returns the number of
 * articles hidden by this pass.
 */
export const applyFeedFilters = (
  root: ParentNode,
  flags: FeedFilterFlags
): number => {
  if (!isFeedPage(window.location.pathname)) return 0;

  let hidden = 0;
  for (const article of articlesIn(root)) {
    const reel = isReel(article);
    const sponsored = isSponsored(article);
    const kind =
      reel && flags.reels
        ? 'reel'
        : sponsored && flags.sponsored
          ? 'sponsored'
          : null;
    const wasBlocked = article.hasAttribute(BLOCKED_ATTR);
    setBlocked(article, kind);
    if (kind && !wasBlocked) hidden += 1;
  }
  return hidden;
};

/**
 * Run an initial sweep, then re-sweep on DOM mutations (Instagram is an SPA
 * with a virtualized feed). Returns a stop function.
 */
export const startFeedBlocker = (
  getFlags: () => FeedFilterFlags
): (() => void) => {
  let scheduled = false;
  const sweep = (): void => {
    scheduled = false;
    applyFeedFilters(document, getFlags());
  };
  const schedule = (): void => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(sweep);
  };

  applyFeedFilters(document, getFlags());
  const observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  return () => observer.disconnect();
};
