import {
  COLLECT_AT_POINT_ACTION,
  COLLECT_PAGE_ACTION,
  DOWNLOAD_ACTION,
  ENABLED_KEY,
} from '@/shared/messages';
import type {
  CollectRequest,
  CollectResult,
  DownloadRequest,
  ImageItem,
} from '@/shared/messages';
import { buildFilename, mediaExtension } from '@/features/save-images/download';
import { createLogger } from '@/shared/logger';

const log = createLogger('Background:');

const MENU_IMAGE_ID = '@companion.instagram.com/browser-image';
const MENU_VIDEO_ID = '@companion.instagram.com/browser-video';
const MENU_POST_ID = '@companion.instagram.com/browser-post';
const INSTAGRAM_MATCHES = [
  'https://www.instagram.com/*',
  'https://instagram.com/*',
];

const isEnabled = async (): Promise<boolean> => {
  const result = await chrome.storage.sync.get(ENABLED_KEY);
  return result[ENABLED_KEY] !== false;
};

const downloadImages = async (
  images: ImageItem[],
  slug: string
): Promise<number> => {
  if (images.length === 0) return 0;

  let queued = 0;
  for (const [index, item] of images.entries()) {
    const fallback = item.kind === 'video' ? 'mp4' : 'jpg';
    const ext = mediaExtension(item.url) ?? fallback;
    try {
      await chrome.downloads.download({
        url: item.url,
        filename: buildFilename(slug, index, ext),
        conflictAction: 'uniquify',
        saveAs: false,
      });
      queued += 1;
    } catch (error) {
      log.error(`download failed for ${item.url}:`, error);
    }
  }
  return queued;
};

const collectFromTab = (
  tabId: number,
  request: CollectRequest
): Promise<CollectResult> =>
  new Promise((resolve) => {
    chrome.tabs.sendMessage(tabId, request, (result) => {
      if (chrome.runtime.lastError || !result) {
        resolve({ images: [], slug: '' });
        return;
      }
      resolve(result as CollectResult);
    });
  });

const handleContextMenuClick = async (
  info: chrome.contextMenus.OnClickData,
  tab?: chrome.tabs.Tab
): Promise<void> => {
  if (!(await isEnabled()) || !tab?.id) return;

  const scope =
    info.menuItemId === MENU_IMAGE_ID
      ? ('image' as const)
      : info.menuItemId === MENU_VIDEO_ID
        ? ('video' as const)
        : ('post' as const);
  const collected = await collectFromTab(tab.id, {
    action: COLLECT_AT_POINT_ACTION,
    scope,
  });
  const { slug } = collected;
  let { images } = collected;

  // Fallback: the content script may not have recorded the click point
  // (e.g. menu opened before injection finished) — use the raw srcUrl.
  if (images.length === 0 && info.srcUrl) {
    images = [
      {
        url: info.srcUrl,
        kind:
          info.menuItemId === MENU_VIDEO_ID || info.mediaType === 'video'
            ? ('video' as const)
            : ('image' as const),
      },
    ];
  }

  if (images.length === 0) {
    log.warn('context menu: no media collected');
    return;
  }

  const queued = await downloadImages(images, slug);
  log.info(`queued ${queued}/${images.length} download(s)`);
};

const setupContextMenus = (): void => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_IMAGE_ID,
      title: 'Download Instagram image',
      contexts: ['image'],
      documentUrlPatterns: INSTAGRAM_MATCHES,
    });
    chrome.contextMenus.create({
      id: MENU_VIDEO_ID,
      title: 'Download Instagram video',
      contexts: ['video'],
      documentUrlPatterns: INSTAGRAM_MATCHES,
    });
    chrome.contextMenus.create({
      id: MENU_POST_ID,
      title: 'Download media in this post',
      contexts: ['page', 'image', 'video'],
      documentUrlPatterns: INSTAGRAM_MATCHES,
    });
  });
};

chrome.runtime.onInstalled.addListener(setupContextMenus);
chrome.runtime.onStartup.addListener(setupContextMenus);
chrome.contextMenus.onClicked.addListener((info, tab) => {
  void handleContextMenuClick(info, tab);
});

chrome.runtime.onMessage.addListener(
  (message: DownloadRequest | CollectRequest, sender, sendResponse) => {
    if (message?.action === COLLECT_PAGE_ACTION) {
      const tabId = sender.tab?.id;
      if (tabId === undefined) {
        sendResponse({ images: [], slug: '' } satisfies CollectResult);
        return;
      }
      void collectFromTab(tabId, { action: COLLECT_PAGE_ACTION }).then(
        (result) => sendResponse(result)
      );
      return true;
    }

    if (message?.action !== DOWNLOAD_ACTION) return;

    void (async () => {
      if (!(await isEnabled())) {
        sendResponse({ queued: 0 });
        return;
      }
      const queued = await downloadImages(message.images, message.slug);
      sendResponse({ queued });
    })();
    return true;
  }
);
