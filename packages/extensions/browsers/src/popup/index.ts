import {
  BLOCK_REELS_KEY,
  BLOCK_SPONSORED_KEY,
  COLLECT_PAGE_ACTION,
  DOWNLOAD_ACTION,
  ENABLED_KEY,
} from '../shared/messages';
import type { CollectResult, DownloadRequest } from '../shared/messages';

const INSTAGRAM_HOST = /(^|\.)instagram\.com$/;

const enabledToggle = document.getElementById(
  'enabledToggle'
) as HTMLInputElement;
const blockReelsToggle = document.getElementById(
  'blockReelsToggle'
) as HTMLInputElement;
const blockSponsoredToggle = document.getElementById(
  'blockSponsoredToggle'
) as HTMLInputElement;
const downloadPageBtn = document.getElementById(
  'downloadPageBtn'
) as HTMLButtonElement;
const statusEl = document.getElementById('status') as HTMLParagraphElement;

const setStatus = (text: string, isError = false): void => {
  statusEl.textContent = text;
  statusEl.classList.toggle('error', isError);
};

const isInstagramTab = (url: string | undefined): boolean => {
  if (!url) return false;
  try {
    return INSTAGRAM_HOST.test(new URL(url).hostname);
  } catch {
    return false;
  }
};

const sendToActiveTab = <T>(message: unknown): Promise<T | null> =>
  new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tabId = tabs[0]?.id;
      if (tabId === undefined) {
        resolve(null);
        return;
      }
      chrome.tabs.sendMessage(tabId, message, (result) => {
        if (chrome.runtime.lastError) {
          resolve(null);
          return;
        }
        resolve((result as T) ?? null);
      });
    });
  });

const downloadPageImages = async (): Promise<void> => {
  downloadPageBtn.disabled = true;
  setStatus('Scanning page for media…');

  const collected = await sendToActiveTab<CollectResult>({
    action: COLLECT_PAGE_ACTION,
  });

  if (!collected || collected.images.length === 0) {
    setStatus('No media found — open an Instagram post first.', true);
    downloadPageBtn.disabled = false;
    return;
  }

  setStatus(`Queueing ${collected.images.length} item(s)…`);

  const response = await new Promise<{ queued?: number } | null>((resolve) => {
    const request: DownloadRequest = {
      action: DOWNLOAD_ACTION,
      images: collected.images,
      slug: collected.slug,
    };
    chrome.runtime.sendMessage(request, (result) => {
      if (chrome.runtime.lastError) {
        resolve(null);
        return;
      }
      resolve((result as { queued?: number }) ?? null);
    });
  });

  const queued = response?.queued ?? 0;
  setStatus(
    queued > 0
      ? `Queued ${queued} download(s) → Downloads/Instagram/`
      : 'Nothing queued (extension disabled?).',
    queued === 0
  );
  downloadPageBtn.disabled = false;
};

const init = async (): Promise<void> => {
  const stored = await chrome.storage.sync.get([
    ENABLED_KEY,
    BLOCK_REELS_KEY,
    BLOCK_SPONSORED_KEY,
  ]);
  enabledToggle.checked = stored[ENABLED_KEY] !== false;
  blockReelsToggle.checked = stored[BLOCK_REELS_KEY] !== false;
  blockSponsoredToggle.checked = stored[BLOCK_SPONSORED_KEY] !== false;

  enabledToggle.addEventListener('change', () => {
    void chrome.storage.sync.set({ [ENABLED_KEY]: enabledToggle.checked });
  });
  blockReelsToggle.addEventListener('change', () => {
    void chrome.storage.sync.set({
      [BLOCK_REELS_KEY]: blockReelsToggle.checked,
    });
  });
  blockSponsoredToggle.addEventListener('change', () => {
    void chrome.storage.sync.set({
      [BLOCK_SPONSORED_KEY]: blockSponsoredToggle.checked,
    });
  });

  downloadPageBtn.addEventListener('click', () => {
    void downloadPageImages();
  });

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  if (!isInstagramTab(tab?.url)) {
    downloadPageBtn.disabled = true;
    setStatus('Open instagram.com to use this page action.');
    return;
  }
};

void init();
