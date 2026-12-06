import {
  BLOCK_REELS_KEY,
  BLOCK_SPONSORED_KEY,
  COLLECT_AT_POINT_ACTION,
  COLLECT_PAGE_ACTION,
  ENABLED_KEY,
} from '../shared/messages';
import type { CollectRequest, CollectResult } from '../shared/messages';
import {
  applyFeedFilters,
  startFeedBlocker,
} from '../features/blocker/blocker';
import type { FeedFilterFlags } from '../features/blocker/blocker';
import {
  collectImageAtPoint,
  collectPageImages,
  collectPostAtPoint,
  collectVideoAtPoint,
} from '../features/save-images/insta';
import { createLogger } from '../shared/logger';

const log = createLogger('Content:');

let enabled = true;
let lastRightClick: { x: number; y: number } | null = null;
const feedFilters: FeedFilterFlags = { reels: true, sponsored: true };

void chrome.storage.sync.get(
  [ENABLED_KEY, BLOCK_REELS_KEY, BLOCK_SPONSORED_KEY],
  (result) => {
    if (chrome.runtime.lastError) return;
    enabled = result[ENABLED_KEY] !== false;
    feedFilters.reels = result[BLOCK_REELS_KEY] !== false;
    feedFilters.sponsored = result[BLOCK_SPONSORED_KEY] !== false;
    applyFeedFilters(document, feedFilters);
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
  applyFeedFilters(document, feedFilters);
});

startFeedBlocker(() => feedFilters);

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
