// Feed blocker: hides reel and sponsored posts from instagram.com surfaces.
// Content-script only — touches `document`/`location`.

export interface FeedFilterFlags {
  reels: boolean;
  sponsored: boolean;
}

export const BLOCKED_ATTR = 'data-ig-companion-blocked';

// Reel URLs are page-level surfaces; other detail pages only skip feed
// filtering so explicitly opened posts remain viewable.
const REELS_PATH = /(^|\/)(reel|reels)(\/|$)/;
const SKIP_PATH = /(^|\/)(p|reel|reels|tv)(\/|$)/;

export const isReelPage = (pathname: string): boolean =>
  REELS_PATH.test(pathname);

export const isFeedPage = (pathname: string): boolean =>
  !SKIP_PATH.test(pathname);

type Navigate = (url: string) => void;

const defaultNavigate: Navigate = (url) => {
  window.location.replace(url);
};

export const enforceReelPageBlock = (
  flags: FeedFilterFlags,
  navigate: Navigate = defaultNavigate
): boolean => {
  if (!flags.reels || !isReelPage(window.location.pathname)) return false;
  navigate('/');
  return true;
};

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
  article.querySelector('a[href*="/reel/"], a[href*="/reels/"]') !== null;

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

const isNearViewport = (article: Element): boolean => {
  const rect = article.getBoundingClientRect();
  const viewportHeight = window.innerHeight || 1;
  const margin = viewportHeight * 0.25;
  return rect.top < viewportHeight + margin && rect.bottom > -margin;
};

/**
 * Hide matching feed articles as they approach the viewport and restore them
 * when they no longer match. Distant matches stay in the layout so infinite
 * scroll does not fetch continuously while the page is at rest.
 */
export const applyFeedFilters = (
  root: ParentNode,
  flags: FeedFilterFlags
): number => {
  if (!isFeedPage(window.location.pathname)) return 0;

  const decisions = articlesIn(root).map((article) => {
    const reel = isReel(article);
    const sponsored = isSponsored(article);
    const matches =
      reel && flags.reels
        ? 'reel'
        : sponsored && flags.sponsored
          ? 'sponsored'
          : null;
    const alreadyBlocked = article.hasAttribute(BLOCKED_ATTR);
    return {
      article,
      kind:
        matches && (alreadyBlocked || isNearViewport(article)) ? matches : null,
    };
  });

  let hidden = 0;
  for (const { article, kind } of decisions) {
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
  getFlags: () => FeedFilterFlags,
  navigate: Navigate = defaultNavigate
): (() => void) => {
  let scheduled = false;
  const sweep = (): void => {
    scheduled = false;
    if (enforceReelPageBlock(getFlags(), navigate)) return;
    applyFeedFilters(document, getFlags());
  };
  const schedule = (): void => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(sweep);
  };

  sweep();
  const observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  window.addEventListener('scroll', schedule, { capture: true, passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('popstate', schedule);
  return () => {
    observer.disconnect();
    window.removeEventListener('scroll', schedule, true);
    window.removeEventListener('resize', schedule);
    window.removeEventListener('popstate', schedule);
  };
};
