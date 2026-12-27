import { bestImageUrl, slugFromUrl } from '@/features/save-images/download';
import type { CollectResult, ImageItem } from '@/shared/messages';
import { createLogger } from '@/shared/logger';

const log = createLogger('Insta:');

const POST_LINK_SELECTOR = 'a[href*="/p/"], a[href*="/reel/"], a[href*="/tv/"]';
const POST_CONTAINER_SELECTOR = 'article, li, [role="article"]';

const isRenderableImage = (img: HTMLImageElement): boolean => {
  const rect = img.getBoundingClientRect();
  return (
    rect.width > 1 &&
    rect.height > 1 &&
    img.src !== '' &&
    !img.src.startsWith('data:')
  );
};

const hasUsableSize = (el: Element): boolean => {
  const rect = el.getBoundingClientRect();
  return rect.width > 1 && rect.height > 1;
};

const isHttpUrl = (url: string): boolean =>
  url.startsWith('https://') || url.startsWith('http://');

/**
 * Best downloadable URL for a <video>: prefer the resolved/current source,
 * then <source> children, then the src attribute. Blob: and data: URLs are
 * session-bound and cannot be fetched by chrome.downloads — skip them.
 */
export const bestVideoUrl = (video: HTMLVideoElement): string => {
  const candidates = [
    video.currentSrc,
    video.src,
    ...Array.from(video.querySelectorAll('source')).map(
      (s) => s.getAttribute('src') ?? ''
    ),
  ];
  for (const url of candidates) {
    if (isHttpUrl(url)) return url;
  }
  return '';
};

const isRenderableVideo = (video: HTMLVideoElement): boolean =>
  hasUsableSize(video) && bestVideoUrl(video) !== '';

/**
 * Find the smallest post-sized container around `element`: the closest
 * article/li, falling back to the element's own post link ancestor.
 */
const postContainerFor = (element: Element): Element => {
  const article = element.closest(POST_CONTAINER_SELECTOR);
  if (article) return article;

  const postLink = element.closest(POST_LINK_SELECTOR);
  return postLink?.parentElement ?? document.body;
};

/** Slug for the post containing `container`, from its permalink. */
const slugForContainer = (container: Element): string => {
  const link = container.matches(POST_LINK_SELECTOR)
    ? container
    : container.querySelector(POST_LINK_SELECTOR);
  const href =
    link instanceof HTMLAnchorElement
      ? link.getAttribute('href')
      : link?.getAttribute('href');
  return slugFromUrl(href);
};

/**
 * Collect every renderable image and video inside `root`, in DOM order.
 * Videos are tagged kind:'video' so the downloader picks the right
 * extension/default filename.
 */
const collectMediaIn = (root: ParentNode): ImageItem[] => {
  const seen = new Set<string>();
  const items: ImageItem[] = [];

  const push = (item: ImageItem) => {
    if (seen.has(item.url)) return;
    seen.add(item.url);
    items.push(item);
  };

  for (const el of root.querySelectorAll('img, video')) {
    if (el instanceof HTMLImageElement) {
      if (!isRenderableImage(el)) continue;
      const url = bestImageUrl(el);
      if (!url) continue;
      push({ url, alt: el.alt || undefined, kind: 'image' });
    } else if (el instanceof HTMLVideoElement) {
      if (!isRenderableVideo(el)) continue;
      const url = bestVideoUrl(el);
      push({ url, kind: 'video' });
    }
  }

  return items;
};

/** Collect every renderable image/video inside the post at viewport coords. */
export const collectPostAtPoint = (
  x: number,
  y: number
): CollectResult | null => {
  const element = document.elementFromPoint(x, y);
  if (!element) return null;

  const container = postContainerFor(element);
  const images = collectMediaIn(container);
  if (images.length === 0) return null;

  return { images, slug: slugForContainer(container) };
};

/** Collect the single best image under viewport coords (context "image"). */
export const collectImageAtPoint = (
  x: number,
  y: number
): CollectResult | null => {
  const element = document.elementFromPoint(x, y);
  const img = element?.closest('img');
  if (!(img instanceof HTMLImageElement)) return null;

  const url = bestImageUrl(img);
  if (!url) return null;

  const container = postContainerFor(img);
  return {
    images: [{ url, alt: img.alt || undefined, kind: 'image' }],
    slug: slugForContainer(container),
  };
};

/** Collect the single video under viewport coords (context "video"). */
export const collectVideoAtPoint = (
  x: number,
  y: number
): CollectResult | null => {
  const element = document.elementFromPoint(x, y);
  const video = element?.closest('video');
  if (!(video instanceof HTMLVideoElement)) return null;

  const url = bestVideoUrl(video);
  if (!url) return null;

  const container = postContainerFor(video);
  return {
    images: [{ url, kind: 'video' }],
    slug: slugForContainer(container),
  };
};

/** Collect media from every post/article currently rendered on the page. */
export const collectPageImages = (): CollectResult => {
  const containers = document.querySelectorAll(POST_CONTAINER_SELECTOR);
  const seen = new Set<string>();
  const images: ImageItem[] = [];
  let slug = '';

  for (const container of containers) {
    if (!slug) slug = slugForContainer(container);
    for (const item of collectMediaIn(container)) {
      if (seen.has(item.url)) continue;
      seen.add(item.url);
      images.push(item);
    }
  }

  log.info(`page collect: ${images.length} media item(s)`);
  return { images, slug };
};
