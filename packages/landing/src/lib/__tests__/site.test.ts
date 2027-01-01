import { describe, expect, it } from 'vitest';
import {
  browserExtensionDownloads,
  releaseDownloadUrl,
  releasePageUrl,
} from '../downloads';
import { repositoryUrl, siteName, siteTagline, siteUrl } from '../site';

describe('site constants', () => {
  it('exposes the repository URL', () => {
    expect(repositoryUrl).toBe(
      'https://github.com/hieudoanm/companion.instagram.com'
    );
  });

  it('defaults the site URL to GitHub Pages', () => {
    expect(siteUrl).toBe('https://hieudoanm.github.io/companion.instagram.com');
  });

  it('exposes name and tagline', () => {
    expect(siteName).toBe('Instagram Companion');
    expect(siteTagline).toContain('Instagram');
  });
});

describe('downloads', () => {
  it('builds release download URLs', () => {
    expect(releaseDownloadUrl('@companion.instagram.com/browser-v3.zip')).toBe(
      'https://github.com/hieudoanm/companion.instagram.com/releases/latest/download/@companion.instagram.com/browser-v3.zip'
    );
  });

  it('exposes the release page URL', () => {
    expect(releasePageUrl).toBe(
      'https://github.com/hieudoanm/companion.instagram.com/releases/latest'
    );
  });

  it('lists browser extension downloads', () => {
    expect(browserExtensionDownloads.map((d) => d.platform)).toEqual([
      'Chromium',
      'Firefox',
      'Safari',
    ]);
    for (const item of browserExtensionDownloads) {
      for (const link of item.links) {
        expect(link.href).toContain('/releases/latest/download/');
      }
    }
  });
});
