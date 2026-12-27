import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyFeedFilters,
  BLOCKED_ATTR,
  enforceReelPageBlock,
  isFeedPage,
  isReelPage,
  startFeedBlocker,
} from '@/features/blocker/blocker';
import type { FeedFilterFlags } from '@/features/blocker/blocker';

const BOTH_ON: FeedFilterFlags = { reels: true, sponsored: true };

const reelArticle = (): HTMLElement => {
  const article = document.createElement('article');
  article.innerHTML =
    '<a href="/alice/reel/abc123/"><video src="r.mp4"></video></a>';
  return article;
};

const sponsoredArticle = (): HTMLElement => {
  const article = document.createElement('article');
  article.innerHTML =
    '<header><span>Sponsored</span></header><img src="a.jpg" alt="ad">';
  return article;
};

const normalArticle = (): HTMLElement => {
  const article = document.createElement('article');
  article.innerHTML = '<img src="b.jpg" alt="photo">';
  return article;
};

beforeEach(() => {
  document.body.innerHTML = '';
});

afterEach(() => {
  window.history.replaceState({}, '', '/');
  vi.unstubAllGlobals();
});

const nextTick = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

describe('isFeedPage', () => {
  it('allows feed surfaces', () => {
    expect(isFeedPage('/')).toBe(true);
    expect(isFeedPage('/explore/')).toBe(true);
    expect(isFeedPage('/alice/')).toBe(true);
  });

  it('skips single-post and reel detail pages', () => {
    expect(isFeedPage('/p/abc123/')).toBe(false);
    expect(isFeedPage('/reel/abc123/')).toBe(false);
    expect(isFeedPage('/reels/')).toBe(false);
    expect(isFeedPage('/alice/reel/abc123/')).toBe(false);
    expect(isFeedPage('/tv/abc123/')).toBe(false);
  });
});

describe('isReelPage', () => {
  it('matches reel feed and detail pages', () => {
    expect(isReelPage('/reel/abc123/')).toBe(true);
    expect(isReelPage('/reels/')).toBe(true);
    expect(isReelPage('/reels/DhYWBX1KBbQ/')).toBe(true);
    expect(isReelPage('/alice/reel/abc123/')).toBe(true);
  });

  it('does not match unrelated paths or partial segments', () => {
    expect(isReelPage('/')).toBe(false);
    expect(isReelPage('/explore/')).toBe(false);
    expect(isReelPage('/p/abc123/')).toBe(false);
    expect(isReelPage('/tv/abc123/')).toBe(false);
    expect(isReelPage('/reelish/')).toBe(false);
  });
});

describe('enforceReelPageBlock', () => {
  it('redirects reel pages to the home feed when reel blocking is enabled', () => {
    window.history.replaceState({}, '', '/reels/DhYWBX1KBbQ/');
    const navigate = vi.fn();

    const blocked = enforceReelPageBlock(BOTH_ON, navigate);

    expect(blocked).toBe(true);
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('leaves reel pages accessible when reel blocking is disabled', () => {
    window.history.replaceState({}, '', '/reel/abc123/');
    const navigate = vi.fn();

    const blocked = enforceReelPageBlock(
      { reels: false, sponsored: true },
      navigate
    );

    expect(blocked).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does not redirect non-reel pages', () => {
    window.history.replaceState({}, '', '/explore/');
    const navigate = vi.fn();

    const blocked = enforceReelPageBlock(BOTH_ON, navigate);

    expect(blocked).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe('applyFeedFilters', () => {
  it('hides reel and sponsored articles when enabled', () => {
    const reel = reelArticle();
    const sponsored = sponsoredArticle();
    const normal = normalArticle();
    document.body.append(reel, sponsored, normal);

    const hidden = applyFeedFilters(document, BOTH_ON);

    expect(hidden).toBe(2);
    expect(reel.style.display).toBe('none');
    expect(reel.getAttribute(BLOCKED_ATTR)).toBe('reel');
    expect(sponsored.style.display).toBe('none');
    expect(sponsored.getAttribute(BLOCKED_ATTR)).toBe('sponsored');
    expect(normal.style.display).toBe('');
    expect(normal.hasAttribute(BLOCKED_ATTR)).toBe(false);
  });

  it('hides link-only reel articles using singular or plural reel URLs', () => {
    const singular = document.createElement('article');
    singular.innerHTML = '<a href="/reel/abc123/">Open reel</a>';
    const plural = document.createElement('article');
    plural.innerHTML = '<a href="/reels/DhYWBX1KBbQ/">Open reel</a>';
    document.body.append(singular, plural);

    applyFeedFilters(document, BOTH_ON);

    expect(singular.style.display).toBe('none');
    expect(plural.style.display).toBe('none');
  });

  it('respects per-filter flags', () => {
    const reel = reelArticle();
    const sponsored = sponsoredArticle();
    document.body.append(reel, sponsored);

    applyFeedFilters(document, { reels: false, sponsored: true });
    expect(reel.style.display).toBe('');
    expect(sponsored.style.display).toBe('none');

    applyFeedFilters(document, { reels: true, sponsored: false });
    expect(reel.style.display).toBe('none');
    expect(sponsored.style.display).toBe('');
    expect(sponsored.hasAttribute(BLOCKED_ATTR)).toBe(false);
  });

  it('restores articles when filters are turned off', () => {
    const reel = reelArticle();
    document.body.append(reel);

    applyFeedFilters(document, BOTH_ON);
    expect(reel.style.display).toBe('none');

    applyFeedFilters(document, { reels: false, sponsored: false });
    expect(reel.style.display).toBe('');
    expect(reel.hasAttribute(BLOCKED_ATTR)).toBe(false);
  });

  it('keeps matching articles in the layout until they approach the viewport', () => {
    const reel = reelArticle();
    reel.getBoundingClientRect = () =>
      ({
        width: 100,
        height: 600,
        top: 2000,
        left: 0,
        right: 100,
        bottom: 2600,
        x: 0,
        y: 2000,
        toJSON: () => ({}),
      }) as DOMRect;
    document.body.append(reel);

    const hidden = applyFeedFilters(document, BOTH_ON);

    expect(hidden).toBe(0);
    expect(reel.style.display).toBe('');
    expect(reel.hasAttribute(BLOCKED_ATTR)).toBe(false);
  });

  it('measures all article positions before hiding anything in a sweep', () => {
    const first = reelArticle();
    const second = reelArticle();
    first.getBoundingClientRect = () =>
      ({
        width: 100,
        height: 800,
        top: 0,
        left: 0,
        right: 100,
        bottom: 800,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    second.getBoundingClientRect = () => {
      const top = first.style.display === 'none' ? 800 : 1600;
      return {
        width: 100,
        height: 800,
        top,
        left: 0,
        right: 100,
        bottom: top + 800,
        x: 0,
        y: top,
        toJSON: () => ({}),
      } as DOMRect;
    };
    document.body.append(first, second);

    applyFeedFilters(document, BOTH_ON);

    expect(first.style.display).toBe('none');
    expect(second.style.display).toBe('');
  });

  it('accepts an article element as the filter root', () => {
    const reel = reelArticle();

    const hidden = applyFeedFilters(reel, BOTH_ON);

    expect(hidden).toBe(1);
    expect(reel.style.display).toBe('none');
  });

  it('does not hide posts merely mentioning "sponsored" in a caption', () => {
    const article = document.createElement('article');
    article.innerHTML =
      '<p>This post is sponsored by my own shop, lol</p><img src="c.jpg">';
    document.body.append(article);

    applyFeedFilters(document, BOTH_ON);
    expect(article.style.display).toBe('');
  });
});

describe('startFeedBlocker', () => {
  it('sweeps initially, coalesces mutations into an animation frame, and stops', async () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    const raf = vi.fn((callback: FrameRequestCallback) => {
      rafCallbacks.push(callback);
      return rafCallbacks.length;
    });
    vi.stubGlobal('requestAnimationFrame', raf);

    const initial = reelArticle();
    document.body.append(initial);
    const flags: FeedFilterFlags = { reels: true, sponsored: true };
    const stop = startFeedBlocker(() => flags);

    expect(initial.style.display).toBe('none');

    initial.remove();
    const replacement = reelArticle();
    document.body.append(replacement);
    document.body.append(document.createElement('div'));
    await nextTick();

    expect(raf).toHaveBeenCalledTimes(1);
    expect(replacement.style.display).toBe('');

    rafCallbacks[0](0);
    expect(replacement.style.display).toBe('none');

    stop();
    document.body.append(reelArticle());
    await nextTick();
    expect(raf).toHaveBeenCalledTimes(1);
  });

  it('hides viewport-filtered articles as scroll geometry changes', async () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((callback: FrameRequestCallback) => {
        rafCallbacks.push(callback);
        return rafCallbacks.length;
      })
    );

    let top = 2000;
    const reel = reelArticle();
    reel.getBoundingClientRect = () =>
      ({
        width: 100,
        height: 600,
        top,
        left: 0,
        right: 100,
        bottom: top + 600,
        x: 0,
        y: top,
        toJSON: () => ({}),
      }) as DOMRect;
    document.body.append(reel);
    const stop = startFeedBlocker(() => BOTH_ON);

    expect(reel.style.display).toBe('');

    top = 800;
    window.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(rafCallbacks).toHaveLength(1);
    rafCallbacks.shift()?.(0);
    expect(reel.style.display).toBe('none');

    top = -1600;
    window.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(rafCallbacks).toHaveLength(1);
    rafCallbacks.shift()?.(0);
    expect(reel.style.display).toBe('none');

    stop();
  });

  it('redirects after SPA navigation renders a reel page', async () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((callback: FrameRequestCallback) => {
        rafCallbacks.push(callback);
        return rafCallbacks.length;
      })
    );
    const navigate = vi.fn();
    const stop = startFeedBlocker(() => BOTH_ON, navigate);

    expect(navigate).not.toHaveBeenCalled();

    window.history.pushState({}, '', '/reels/DhYWBX1KBbQ/');
    document.body.append(document.createElement('main'));
    await nextTick();

    expect(rafCallbacks).toHaveLength(1);
    rafCallbacks.shift()?.(0);
    expect(navigate).toHaveBeenCalledWith('/');

    stop();
  });
});
