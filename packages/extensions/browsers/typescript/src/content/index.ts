import {
  BLOCK_REELS_KEY,
  BLOCK_SPONSORED_KEY,
  COLLECT_AT_POINT_ACTION,
  COLLECT_PAGE_ACTION,
  DOWNLOAD_ACTION,
  ENABLED_KEY,
} from '@/shared/messages';
import type {
  CollectRequest,
  CollectResult,
  DownloadRequest,
} from '@/shared/messages';
import {
  applyFeedFilters,
  enforceReelPageBlock,
  startFeedBlocker,
} from '@/features/blocker/blocker';
import type { FeedFilterFlags } from '@/features/blocker/blocker';
import { mountFloatingWidget } from '@/features/floating-widget/widget';
import type {
  FloatingWidgetController,
  FloatingWidgetSettings,
} from '@/features/floating-widget/widget';
import {
  collectImageAtPoint,
  collectPageImages,
  collectPostAtPoint,
  collectVideoAtPoint,
} from '@/features/save-images/insta';
import { createLogger } from '@/shared/logger';

const log = createLogger('Content:');

let enabled = true;
let lastRightClick: { x: number; y: number } | null = null;
const feedFilters: FeedFilterFlags = { reels: true, sponsored: true };
let widget: FloatingWidgetController | null = null;

const syncWidgetSettings = (): void => {
  widget?.updateSettings({
    enabled,
    blockReels: feedFilters.reels,
    blockSponsored: feedFilters.sponsored,
  });
};

const applyFeedControls = (): void => {
  if (enforceReelPageBlock(feedFilters)) return;
  applyFeedFilters(document, feedFilters);
};

const sendDownloadRequest = (
  request: DownloadRequest
): Promise<{ queued?: number } | null> =>
  new Promise((resolve) => {
    try {
      chrome.runtime.sendMessage(request, (result) => {
        if (chrome.runtime.lastError) {
          resolve(null);
          return;
        }
        resolve((result as { queued?: number } | undefined) ?? null);
      });
    } catch {
      resolve(null);
    }
  });

const downloadPageMedia = async (): Promise<void> => {
  if (!enabled) {
    widget?.setStatus('Downloader is disabled.', true);
    return;
  }

  widget?.setStatus('Scanning page for media…');
  const collected = collectPageImages();
  if (collected.images.length === 0) {
    widget?.setStatus('No media found on this page.', true);
    return;
  }

  widget?.setStatus(`Queueing ${collected.images.length} item(s)…`);
  const response = await sendDownloadRequest({
    action: DOWNLOAD_ACTION,
    images: collected.images,
    slug: collected.slug,
  });
  const queued = response?.queued ?? 0;
  widget?.setStatus(
    queued > 0
      ? `Queued ${queued} download(s) → Downloads/Instagram/`
      : 'Nothing queued.',
    queued === 0
  );
};

const updateWidgetSetting = (
  key: keyof FloatingWidgetSettings,
  value: boolean
): void => {
  if (key === 'enabled') enabled = value;
  if (key === 'blockReels') feedFilters.reels = value;
  if (key === 'blockSponsored') feedFilters.sponsored = value;
  applyFeedControls();
  void chrome.storage.sync.set({ [key]: value });
};

const initializeControls = (): void => {
  widget = mountFloatingWidget(
    {
      downloadPage: () => downloadPageMedia(),
      updateSetting: updateWidgetSetting,
    },
    {
      enabled,
      blockReels: feedFilters.reels,
      blockSponsored: feedFilters.sponsored,
    }
  );
  startFeedBlocker(() => feedFilters);
};

void chrome.storage.sync.get(
  [ENABLED_KEY, BLOCK_REELS_KEY, BLOCK_SPONSORED_KEY],
  (result) => {
    if (!chrome.runtime.lastError) {
      enabled = result[ENABLED_KEY] !== false;
      feedFilters.reels = result[BLOCK_REELS_KEY] !== false;
      feedFilters.sponsored = result[BLOCK_SPONSORED_KEY] !== false;
    }
    initializeControls();
    if (chrome.runtime.lastError) return;
    syncWidgetSettings();
  }
);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync') return;
  if (ENABLED_KEY in changes) {
    enabled = changes[ENABLED_KEY]?.newValue !== false;
  }
  if (BLOCK_REELS_KEY in changes) {
    feedFilters.reels = changes[BLOCK_REELS_KEY]?.newValue !== false;
  }
  if (BLOCK_SPONSORED_KEY in changes) {
    feedFilters.sponsored = changes[BLOCK_SPONSORED_KEY]?.newValue !== false;
  }
  applyFeedControls();
  syncWidgetSettings();
});

document.addEventListener(
  'contextmenu',
  (event) => {
    lastRightClick = { x: event.clientX, y: event.clientY };
  },
  true
);

chrome.runtime.onMessage.addListener(
  (message: CollectRequest, _sender, sendResponse) => {
    if (message?.action === COLLECT_PAGE_ACTION) {
      if (!enabled) {
        sendResponse({ images: [], slug: '' } satisfies CollectResult);
        return;
      }
      sendResponse(collectPageImages());
      return;
    }

    if (message?.action !== COLLECT_AT_POINT_ACTION) return;

    const point =
      typeof message.x === 'number' && typeof message.y === 'number'
        ? { x: message.x, y: message.y }
        : lastRightClick;

    if (!enabled || !point) {
      sendResponse({ images: [], slug: '' } satisfies CollectResult);
      return;
    }

    const result =
      message.scope === 'image'
        ? collectImageAtPoint(point.x, point.y)
        : message.scope === 'video'
          ? collectVideoAtPoint(point.x, point.y)
          : collectPostAtPoint(point.x, point.y);

    if (!result) {
      log.warn(`no media found at ${point.x},${point.y}`);
      sendResponse({ images: [], slug: '' } satisfies CollectResult);
      return;
    }

    sendResponse(result);
  }
);
