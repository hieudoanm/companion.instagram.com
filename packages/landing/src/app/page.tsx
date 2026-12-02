import type { Metadata } from 'next';
import type { FC } from 'react';
import {
  PiBrowser,
  PiDownloadSimple,
  PiImages,
  PiLightning,
  PiShieldCheck,
} from 'react-icons/pi';

import CTA from '@/components/molecules/CTA';
import Features, { type Feature } from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import Terminal from '@/components/molecules/Terminal';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const FEATURES: Feature[] = [
  {
    title: 'Right-click to download',
    body: 'A "Download Instagram image" entry appears in the context menu on any image at instagram.com — posts, reels covers, profile pictures, DMs.',
    icon: PiDownloadSimple,
  },
  {
    title: 'Full resolution',
    body: 'The extension parses srcset and picks the largest available variant instead of saving the compressed thumbnail the page displays.',
    icon: PiImages,
  },
  {
    title: 'Zero overhead',
    body: 'One content script and a small background worker scoped to instagram.com. No tracking, no analytics, no network calls of its own.',
    icon: PiLightning,
  },
  {
    title: 'Manifest V2 + V3',
    body: 'Ships both builds from the same source: MV3 for modern Chrome, Edge, and Firefox, MV2 for legacy browsers.',
    icon: PiShieldCheck,
  },
  {
    title: 'Sensible filenames',
    body: 'Downloads are named after the post shortcode (instagram-CxYz123.jpg) and uniquified automatically on conflicts.',
    icon: PiBrowser,
  },
];

const DEMO_LINES = [
  '$ right-click any Instagram image',
  '▸ Download Instagram image',
  '→ instagram-CxYz123.jpg · 2160×3840 · queued',
  '→ instagram-DaBc456.jpg · 1080×1350 · queued',
  'done — 2 files saved to ~/Downloads/Instagram/',
];

const HomePage: FC = () => {
  return (
    <>
      <Hero
        title={
          <>
            Save <span className="text-primary">Instagram</span> images in full
            resolution
          </>
        }
        description='A tiny browser extension that adds a "Download Instagram image" option to the right-click menu — grab the highest-quality version of any photo or reel cover, straight to your downloads folder.'
        primary={{ label: 'Get the extension', href: '/downloads/' }}
        secondary={{
          label: 'View on GitHub',
          href: 'https://github.com/hieudoanm/instagram.com',
          external: true,
        }}
        stats={[
          { value: 'MV2+V3', label: 'manifest builds' },
          { value: '0', label: 'tracking scripts' },
          { value: '1', label: 'right-click away' },
        ]}>
        <Terminal lines={DEMO_LINES} />
      </Hero>
      <Features
        title="What’s inside"
        description="One context-menu entry. That’s the whole trick."
        features={FEATURES}
      />
      <CTA
        title="Ready to save some pixels?"
        description="Free and open source — grab the build for your browser in under a minute."
        primary={{ label: 'Downloads', href: '/downloads/' }}
        secondary={{
          label: 'GitHub repository',
          href: 'https://github.com/hieudoanm/instagram.com',
          external: true,
        }}
      />
    </>
  );
};

export default HomePage;
