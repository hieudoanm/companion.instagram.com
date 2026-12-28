import { describe, expect, it } from 'vitest';
import {
  bestImageUrl,
  bestSrcsetUrl,
  buildFilename,
  imageExtension,
  mediaExtension,
  sanitizeSlug,
  slugFromUrl,
} from '@/features/save-images/download';

describe('bestSrcsetUrl', () => {
  it('returns empty string for empty input', () => {
    expect(bestSrcsetUrl('')).toBe('');
    expect(bestSrcsetUrl(null)).toBe('');
    expect(bestSrcsetUrl(undefined)).toBe('');
  });

  it('picks the largest width descriptor', () => {
    const srcset =
      'https://cdn.example.com/img-150.jpg 150w, https://cdn.example.com/img-640.jpg 640w, https://cdn.example.com/img-1080.jpg 1080w';
    expect(bestSrcsetUrl(srcset)).toBe('https://cdn.example.com/img-1080.jpg');
  });

  it('handles descriptors in any order', () => {
    const srcset =
      'https://cdn.example.com/big.jpg 1080w, https://cdn.example.com/small.jpg 150w';
    expect(bestSrcsetUrl(srcset)).toBe('https://cdn.example.com/big.jpg');
  });

  it('falls back to last candidate for descriptor-less srcset', () => {
    const srcset =
      'https://cdn.example.com/a.jpg 1x, https://cdn.example.com/b.jpg 2x';
    expect(bestSrcsetUrl(srcset)).toBe('https://cdn.example.com/b.jpg');
  });

  it('ignores malformed candidates', () => {
    const srcset = ' , https://cdn.example.com/ok.jpg 640w , ';
    expect(bestSrcsetUrl(srcset)).toBe('https://cdn.example.com/ok.jpg');
  });
});

describe('bestImageUrl', () => {
  it('prefers srcset over src', () => {
    expect(
      bestImageUrl({
        src: 'https://cdn.example.com/small.jpg',
        srcset: 'https://cdn.example.com/big.jpg 1080w',
      })
    ).toBe('https://cdn.example.com/big.jpg');
  });

  it('falls back to currentSrc then src', () => {
    expect(
      bestImageUrl({
        src: 'https://cdn.example.com/src.jpg',
        currentSrc: 'https://cdn.example.com/current.jpg',
      })
    ).toBe('https://cdn.example.com/current.jpg');
    expect(bestImageUrl({ src: 'https://cdn.example.com/src.jpg' })).toBe(
      'https://cdn.example.com/src.jpg'
    );
  });

  it('returns empty string when nothing is set', () => {
    expect(bestImageUrl({})).toBe('');
  });
});

describe('imageExtension', () => {
  it('extracts known extensions', () => {
    expect(imageExtension('https://cdn.example.com/a/b/photo.JPG')).toBe('jpg');
    expect(imageExtension('https://cdn.example.com/x.webp?v=2')).toBe('webp');
    expect(imageExtension('https://cdn.example.com/x.png#frag')).toBe('png');
  });

  it('returns null for extensionless CDN urls', () => {
    expect(
      imageExtension('https://scontent.cdninstagram.com/v/t51.2885-15/x')
    ).toBeNull();
    expect(imageExtension('not a url')).toBeNull();
  });
});

describe('sanitizeSlug', () => {
  it('keeps safe characters', () => {
    expect(sanitizeSlug('ABC_def-123')).toBe('ABC_def-123');
  });

  it('replaces unsafe characters with dashes', () => {
    expect(sanitizeSlug('my post/photo!')).toBe('my-post-photo');
  });

  it('falls back to post for empty input', () => {
    expect(sanitizeSlug('')).toBe('post');
    expect(sanitizeSlug('!!!')).toBe('post');
  });
});

describe('mediaExtension', () => {
  it('detects video extensions', () => {
    expect(mediaExtension('https://cdn.example.com/v/clip.mp4')).toBe('mp4');
    expect(mediaExtension('https://cdn.example.com/v/clip.WEBM?oh=1')).toBe(
      'webm'
    );
    expect(mediaExtension('https://cdn.example.com/v/clip.mov')).toBe('mov');
  });

  it('still detects image extensions', () => {
    expect(mediaExtension('https://cdn.example.com/p/photo.jpg')).toBe('jpg');
  });
});

describe('buildFilename', () => {
  it('builds a nested instagram path', () => {
    expect(buildFilename('ABC123', 0, 'jpg')).toBe('Instagram/ABC123/01.jpg');
    expect(buildFilename('ABC123', 11, 'webp')).toBe(
      'Instagram/ABC123/12.webp'
    );
  });

  it('omits extension when null', () => {
    expect(buildFilename('post', 2, null)).toBe('Instagram/post/03');
  });
});

describe('slugFromUrl', () => {
  it('extracts shortcode from post urls', () => {
    expect(slugFromUrl('https://www.instagram.com/p/AbC_123-xYz/')).toBe(
      'AbC_123-xYz'
    );
    expect(slugFromUrl('https://www.instagram.com/reel/XYZ789/')).toBe(
      'XYZ789'
    );
  });

  it('returns empty for non-post urls', () => {
    expect(slugFromUrl('https://www.instagram.com/explore/')).toBe('');
    expect(slugFromUrl(null)).toBe('');
    expect(slugFromUrl(undefined)).toBe('');
  });
});
