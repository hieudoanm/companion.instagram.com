import {
  COLLECT_AT_POINT_ACTION,
  COLLECT_PAGE_ACTION,
  ENABLED_KEY,
} from '../shared/messages';
import type { CollectRequest, CollectResult } from '../shared/messages';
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

void chrome.storage.sync.get(ENABLED_KEY, (result) => {
  if (chrome.runtime.lastError) return;
  enabled = result[ENABLED_KEY] !== false;
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && ENABLED_KEY in changes) {
    enabled = changes[ENABLED_KEY]?.newValue !== false;
  }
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
