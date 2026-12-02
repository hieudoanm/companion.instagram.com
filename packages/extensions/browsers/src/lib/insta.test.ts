import { beforeAll, describe, expect, it } from 'vitest';

// jsdom has no layout; give every element a visible box by default.
beforeAll(() => {
  Element.prototype.getBoundingClientRect = () =>
    ({
      width: 100,
      height: 100,
      top: 0,
      left: 0,
      right: 100,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
});

const stubRect = (el: Element): void => {
  el.getBoundingClientRect = () =>
    ({
      width: 100,
      height: 100,
      top: 0,
      left: 0,
      right: 100,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
};

const makeImage = (src: string, srcset?: string): HTMLImageElement => {
  const img = document.createElement('img');
  img.src = src;
  if (srcset) img.srcset = srcset;
  stubRect(img);
  return img;
};

describe('collectImagesIn via collectPageImages', () => {
  it('collects deduped best-resolution urls from articles', async () => {
    document.body.innerHTML = `
      <article>
        <a href="/p/SHORTCODE1/"><img src="https://cdn.example.com/s.jpg"
             srcset="https://cdn.example.com/s.jpg 150w, https://cdn.example.com/b.jpg 1080w"></a>
        <img src="https://cdn.example.com/s.jpg">
        <img src="https://cdn.example.com/extra.webp">
      </article>
      <article>
        <a href="/p/SHORTCODE2/"><img src="https://cdn.example.com/other.jpg"></a>
      </article>`;

    const { collectPageImages } = await import('./insta');
    const result = collectPageImages();

    expect(result.slug).toBe('SHORTCODE1');
    expect(result.images.map((i) => i.url)).toEqual([
      'https://cdn.example.com/b.jpg',
      'https://cdn.example.com/s.jpg',
      'https://cdn.example.com/extra.webp',
      'https://cdn.example.com/other.jpg',
    ]);
  });

  it('skips empty-src and hidden images', async () => {
    const hidden = makeImage('https://cdn.example.com/hidden.jpg');
    hidden.getBoundingClientRect = () => ({ width: 0, height: 0 }) as DOMRect;
    const empty = document.createElement('img');
    document.body.innerHTML = '';
    const article = document.createElement('article');
    article.appendChild(makeImage('https://cdn.example.com/ok.jpg'));
    article.appendChild(hidden);
    article.appendChild(empty);
    document.body.appendChild(article);

    const { collectPageImages } = await import('./insta');
    const result = collectPageImages();

    expect(result.images.map((i) => i.url)).toEqual([
      'https://cdn.example.com/ok.jpg',
    ]);
  });
});

describe('collectPostAtPoint', () => {
  it('returns null when nothing is under the point', async () => {
    document.body.innerHTML = '<article></article>';
    document.elementFromPoint = () => null;

    const { collectPostAtPoint } = await import('./insta');
    expect(collectPostAtPoint(10, 10)).toBeNull();
  });

  it('collects images from the post container at the point', async () => {
    document.body.innerHTML = `
      <article>
        <div><a href="/p/POST99/"></a></div>
        <img src="https://cdn.example.com/one.jpg">
        <img src="https://cdn.example.com/two.jpg">
      </article>`;
    const article = document.querySelector('article')!;
    document.elementFromPoint = () => article;

    const { collectPostAtPoint } = await import('./insta');
    const result = collectPostAtPoint(50, 50);

    expect(result?.slug).toBe('POST99');
    expect(result?.images).toHaveLength(2);
  });
});
