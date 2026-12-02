import { bestImageUrl, slugFromUrl } from './download';
import type { CollectResult, ImageItem } from './messages';
import { createLogger } from '../utils/log';

const log = createLogger('Insta:');

const POST_LINK_SELECTOR =
  'a[href*="/p/"], a[href*="/reel/"], a[href*="/tv/"]';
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

const collectImagesIn = (root: ParentNode): ImageItem[] => {
  const seen = new Set<string>();
  const items: ImageItem[] = [];

  for (const img of root.querySelectorAll('img')) {
    if (!isRenderableImage(img)) continue;
    const url = bestImageUrl(img);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    items.push({ url, alt: img.alt || undefined });
  }

  return items;
};

/** Collect every renderable image inside the post at viewport coords. */
export const collectPostAtPoint = (
  x: number,
  y: number
): CollectResult | null => {
  const element = document.elementFromPoint(x, y);
  if (!element) return null;

  const container = postContainerFor(element);
  const images = collectImagesIn(container);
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
    images: [{ url, alt: img.alt || undefined }],
    slug: slugForContainer(container),
  };
};

/** Collect images from every post/article currently rendered on the page. */
export const collectPageImages = (): CollectResult => {
  const containers = document.querySelectorAll(POST_CONTAINER_SELECTOR);
  const seen = new Set<string>();
  const images: ImageItem[] = [];
  let slug = '';

  for (const container of containers) {
    if (!slug) slug = slugForContainer(container);
    for (const item of collectImagesIn(container)) {
      if (seen.has(item.url)) continue;
      seen.add(item.url);
      images.push(item);
    }
  }

  log.info(`page collect: ${images.length} image(s)`);
  return { images, slug };
};
