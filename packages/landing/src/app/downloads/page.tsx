import type { Metadata } from 'next';
import type { FC } from 'react';
import type { IconType } from 'react-icons';
import { PiBrowser, PiGoogleChromeLogo, PiTerminal } from 'react-icons/pi';
import { FaFirefox, FaSafari } from 'react-icons/fa';

import DownloadsTemplate from '@/components/templates/DownloadsTemplate';
import type { DownloadCell } from '@/components/templates/DownloadsTemplate';
import {
  browserExtensionDownloads,
  releasePageUrl,
  type DownloadItem,
} from '@/lib/downloads';
import { repositoryUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Downloads',
  description:
    'Download the Instagram photo and video downloader extension for Chrome, Edge, Brave, Firefox, and other Chromium or Gecko browsers.',
  alternates: { canonical: '/downloads/' },
};

const GITHUB = repositoryUrl;
const RELEASE_PAGE = releasePageUrl;

const ICONS: Record<string, IconType> = {
  Chromium: PiGoogleChromeLogo,
  Firefox: FaFirefox,
  Safari: FaSafari,
};

const toCell = (item: DownloadItem): DownloadCell => ({
  name: item.platform,
  icon: ICONS[item.platform] ?? PiBrowser,
  desc: item.description,
  assets: item.links,
});

const DownloadsPage: FC = () => {
  const browserCells = browserExtensionDownloads.map(toCell);

  return (
    <DownloadsTemplate
      main={false}
      title="Downloads"
      tagline="Browser extension builds are attached to the latest GitHub release."
      releaseUrl={RELEASE_PAGE}
      sections={[
        {
          icon: PiBrowser,
          title: 'Browsers Extensions',
          cells: browserCells,
          dropdown: true,
          note: (
            <div className="bg-base-200 mt-6 rounded-2xl p-6">
              <h3 className="text-base-content m-0 mb-2 flex items-center gap-2 text-lg">
                <PiTerminal className="h-5 w-5" />
                Install from source
              </h3>
              <p className="text-base-content/60 mb-4 text-sm">
                Prefer to build it yourself? Clone the repository and run the
                package target:
              </p>
              <code className="bg-neutral text-neutral-content block overflow-x-auto rounded-lg px-4 py-3 font-mono text-sm">
                git clone {GITHUB} && cd instagram.com && pnpm install && pnpm
                --filter @companion.instagram.com/browser build
              </code>
              <p className="text-base-content/50 mt-4 text-sm">
                Releases:{' '}
                <a
                  href={RELEASE_PAGE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link link-primary">
                  github.com/hieudoanm/companion.instagram.com/releases ↗
                </a>
              </p>
            </div>
          ),
        },
      ]}
    />
  );
};

export default DownloadsPage;
