import { repositoryUrl } from './site';

export const releaseDownloadUrl = (asset: string): string =>
  `${repositoryUrl}/releases/latest/download/${asset}`;

export const releasePageUrl = `${repositoryUrl}/releases/latest`;

export interface DownloadLink {
  label: string;
  href: string;
}

export interface DownloadItem {
  platform: string;
  description: string;
  links: DownloadLink[];
}

export const browserExtensionDownloads: DownloadItem[] = [
  {
    platform: 'Chromium',
    description:
      'Chrome, Edge, Brave and other Chromium browsers — Manifest V3. Self-signed .crx or load the .zip unpacked.',
    links: [
      {
        label: 'Chrome (.crx)',
        href: releaseDownloadUrl('@companion.instagram.com/browser-v3.crx'),
      },
      {
        label: 'Zip (.zip)',
        href: releaseDownloadUrl('@companion.instagram.com/browser-v3.zip'),
      },
    ],
  },
  {
    platform: 'Firefox',
    description:
      'Mozilla Firefox (Gecko) — MV3 recommended via .xpi, MV2 zip for legacy versions.',
    links: [
      {
        label: 'Firefox (.xpi)',
        href: releaseDownloadUrl('@companion.instagram.com/browser-v3.xpi'),
      },
      {
        label: 'MV2 (.zip)',
        href: releaseDownloadUrl('@companion.instagram.com/browser-v2.zip'),
      },
    ],
  },
  {
    platform: 'Safari',
    description: 'Safari on macOS — WebExtension build.',
    links: [
      {
        label: 'Safari (.zip)',
        href: releaseDownloadUrl('@companion.instagram.com/browser-safari.zip'),
      },
    ],
  },
];
