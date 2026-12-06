import { beforeEach, describe, expect, it } from 'vitest';
import { applyFeedFilters, BLOCKED_ATTR, isFeedPage } from './blocker';
import type { FeedFilterFlags } from './blocker';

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

  it('does not hide posts merely mentioning "sponsored" in a caption', () => {
    const article = document.createElement('article');
    article.innerHTML =
      '<p>This post is sponsored by my own shop, lol</p><img src="c.jpg">';
    document.body.append(article);

    applyFeedFilters(document, BOTH_ON);
    expect(article.style.display).toBe('');
  });
});
