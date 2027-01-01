import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  COLLECT_AT_POINT_ACTION,
  COLLECT_PAGE_ACTION,
  DOWNLOAD_ACTION,
  ENABLED_KEY,
} from '@/shared/messages';
import type { CollectResult } from '@/shared/messages';

type SendResponse = (response?: unknown) => void;
type RuntimeMessageListener = (
  message: unknown,
  sender: chrome.runtime.MessageSender,
  sendResponse: SendResponse
) => boolean | void;
type ContextMenuClickListener = (
  info: chrome.contextMenus.OnClickData,
  tab?: chrome.tabs.Tab
) => void;

const flushAsync = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

const createChromeHarness = () => {
  const installedListeners: Array<() => void> = [];
  const startupListeners: Array<() => void> = [];
  const messageListeners: RuntimeMessageListener[] = [];
  const clickListeners: ContextMenuClickListener[] = [];

  const runtime = {
    lastError: undefined as { message?: string } | undefined,
    onInstalled: {
      addListener: vi.fn((listener: () => void) => {
        installedListeners.push(listener);
      }),
    },
    onStartup: {
      addListener: vi.fn((listener: () => void) => {
        startupListeners.push(listener);
      }),
    },
    onMessage: {
      addListener: vi.fn((listener: RuntimeMessageListener) => {
        messageListeners.push(listener);
      }),
    },
  };

  const contextMenusCreate = vi.fn();
  const contextMenusRemoveAll = vi.fn((callback: () => void) => {
    callback();
  });
  const downloadsDownload = vi.fn(() => Promise.resolve(1));
  const storageGet = vi.fn(() => Promise.resolve({ [ENABLED_KEY]: true }));
  const tabsSendMessage = vi.fn(
    (
      _tabId: number,
      _request: unknown,
      callback: (result?: unknown) => void
    ) => {
      callback({ images: [], slug: '' } satisfies CollectResult);
    }
  );

  const api = {
    runtime,
    contextMenus: {
      create: contextMenusCreate,
      removeAll: contextMenusRemoveAll,
      onClicked: {
        addListener: vi.fn((listener: ContextMenuClickListener) => {
          clickListeners.push(listener);
        }),
      },
    },
    downloads: {
      download: downloadsDownload,
    },
    storage: {
      sync: {
        get: storageGet,
      },
    },
    tabs: {
      sendMessage: tabsSendMessage,
    },
  };

  return {
    api,
    clickListeners,
    contextMenusCreate,
    contextMenusRemoveAll,
    downloadsDownload,
    installedListeners,
    messageListeners,
    runtime,
    startupListeners,
    storageGet,
    tabsSendMessage,
  };
};

const setupBackground = async () => {
  vi.resetModules();
  const harness = createChromeHarness();
  vi.stubGlobal('chrome', harness.api);
  await import('@/background/index');
  return harness;
};

const clickInfo = (
  menuItemId: string,
  extra: Partial<chrome.contextMenus.OnClickData> = {}
): chrome.contextMenus.OnClickData =>
  ({
    menuItemId,
    editable: false,
    pageUrl: 'https://www.instagram.com/',
    ...extra,
  }) as chrome.contextMenus.OnClickData;

const tab = (id = 7): chrome.tabs.Tab => ({ id }) as chrome.tabs.Tab;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('background entrypoint', () => {
  it('registers the three Instagram context menus on install and startup', async () => {
    const harness = await setupBackground();

    expect(harness.installedListeners).toHaveLength(1);
    expect(harness.startupListeners).toHaveLength(1);

    harness.installedListeners[0]();
    harness.startupListeners[0]();

    expect(harness.contextMenusRemoveAll).toHaveBeenCalledTimes(2);
    expect(harness.contextMenusCreate).toHaveBeenCalledTimes(6);
    expect(harness.contextMenusCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        id: '@companion.instagram.com/browser-image',
        contexts: ['image'],
      })
    );
    expect(harness.contextMenusCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        id: '@companion.instagram.com/browser-video',
        contexts: ['video'],
      })
    );
    expect(harness.contextMenusCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        id: '@companion.instagram.com/browser-post',
        contexts: ['page', 'image', 'video'],
      })
    );
  });

  it('collects and downloads media for a context-menu image click', async () => {
    const harness = await setupBackground();
    harness.tabsSendMessage.mockImplementation(
      (
        _tabId: number,
        _request: unknown,
        callback: (result?: unknown) => void
      ) => {
        callback({
          images: [{ url: 'https://cdn.example.com/image.jpg', kind: 'image' }],
          slug: 'POST123',
        } satisfies CollectResult);
      }
    );

    harness.clickListeners[0](
      clickInfo('@companion.instagram.com/browser-image'),
      tab()
    );
    await flushAsync();

    expect(harness.tabsSendMessage).toHaveBeenCalledWith(
      7,
      { action: COLLECT_AT_POINT_ACTION, scope: 'image' },
      expect.any(Function)
    );
    expect(harness.downloadsDownload).toHaveBeenCalledWith({
      url: 'https://cdn.example.com/image.jpg',
      filename: 'Instagram/POST123/01.jpg',
      conflictAction: 'uniquify',
      saveAs: false,
    });
  });

  it('falls back to a video srcUrl when point collection finds nothing', async () => {
    const harness = await setupBackground();

    harness.clickListeners[0](
      clickInfo('@companion.instagram.com/browser-video', {
        srcUrl: 'https://cdn.example.com/extensionless-video',
        mediaType: 'video',
      }),
      tab()
    );
    await flushAsync();

    expect(harness.tabsSendMessage).toHaveBeenCalledWith(
      7,
      { action: COLLECT_AT_POINT_ACTION, scope: 'video' },
      expect.any(Function)
    );
    expect(harness.downloadsDownload).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'https://cdn.example.com/extensionless-video',
        filename: 'Instagram/post/01.mp4',
      })
    );
  });

  it('uses post scope and treats a srcUrl fallback as an image', async () => {
    const harness = await setupBackground();

    harness.clickListeners[0](
      clickInfo('@companion.instagram.com/browser-post', {
        srcUrl: 'https://cdn.example.com/fallback.png',
      }),
      tab()
    );
    await flushAsync();

    expect(harness.tabsSendMessage).toHaveBeenCalledWith(
      7,
      { action: COLLECT_AT_POINT_ACTION, scope: 'post' },
      expect.any(Function)
    );
    expect(harness.downloadsDownload).toHaveBeenCalledWith(
      expect.objectContaining({ filename: 'Instagram/post/01.png' })
    );
  });

  it('does not collect context-menu media while disabled or without a tab id', async () => {
    const harness = await setupBackground();
    harness.storageGet.mockResolvedValue({ [ENABLED_KEY]: false });

    harness.clickListeners[0](
      clickInfo('@companion.instagram.com/browser-image'),
      tab()
    );
    await flushAsync();
    harness.storageGet.mockResolvedValue({ [ENABLED_KEY]: true });
    harness.clickListeners[0](
      clickInfo('@companion.instagram.com/browser-image'),
      {
        id: undefined,
      } as chrome.tabs.Tab
    );
    await flushAsync();

    expect(harness.tabsSendMessage).not.toHaveBeenCalled();
    expect(harness.downloadsDownload).not.toHaveBeenCalled();
  });

  it('returns an empty result for page collection without a sender tab', async () => {
    const harness = await setupBackground();
    const sendResponse = vi.fn();

    const result = harness.messageListeners[0](
      { action: COLLECT_PAGE_ACTION },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );

    expect(result).toBeUndefined();
    expect(sendResponse).toHaveBeenCalledWith({ images: [], slug: '' });
  });

  it('forwards page collection to the sender tab', async () => {
    const harness = await setupBackground();
    const collected: CollectResult = {
      images: [{ url: 'https://cdn.example.com/page.jpg', kind: 'image' }],
      slug: 'PAGE123',
    };
    harness.tabsSendMessage.mockImplementation(
      (
        _tabId: number,
        _request: unknown,
        callback: (result?: unknown) => void
      ) => {
        callback(collected);
      }
    );
    const sendResponse = vi.fn();

    const result = harness.messageListeners[0](
      { action: COLLECT_PAGE_ACTION },
      { tab: tab(12) } as chrome.runtime.MessageSender,
      sendResponse
    );

    expect(result).toBe(true);
    await flushAsync();
    expect(harness.tabsSendMessage).toHaveBeenCalledWith(
      12,
      { action: COLLECT_PAGE_ACTION },
      expect.any(Function)
    );
    expect(sendResponse).toHaveBeenCalledWith(collected);
  });

  it('returns an empty collection when the content script cannot be reached', async () => {
    const harness = await setupBackground();
    harness.tabsSendMessage.mockImplementation(
      (
        _tabId: number,
        _request: unknown,
        callback: (result?: unknown) => void
      ) => {
        harness.runtime.lastError = { message: 'missing content script' };
        callback(undefined);
        harness.runtime.lastError = undefined;
      }
    );
    const sendResponse = vi.fn();

    harness.messageListeners[0](
      { action: COLLECT_PAGE_ACTION },
      { tab: tab(12) } as chrome.runtime.MessageSender,
      sendResponse
    );
    await flushAsync();

    expect(sendResponse).toHaveBeenCalledWith({ images: [], slug: '' });
  });

  it('queues download requests while enabled', async () => {
    const harness = await setupBackground();
    const sendResponse = vi.fn();

    const result = harness.messageListeners[0](
      {
        action: DOWNLOAD_ACTION,
        images: [
          { url: 'https://cdn.example.com/one.jpg', kind: 'image' },
          { url: 'https://cdn.example.com/two', kind: 'video' },
        ],
        slug: 'MIXED',
      },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );

    expect(result).toBe(true);
    await flushAsync();
    expect(harness.downloadsDownload).toHaveBeenCalledTimes(2);
    expect(harness.downloadsDownload).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ filename: 'Instagram/MIXED/02.mp4' })
    );
    expect(sendResponse).toHaveBeenCalledWith({ queued: 2 });
  });

  it('reports zero queued downloads while disabled', async () => {
    const harness = await setupBackground();
    harness.storageGet.mockResolvedValue({ [ENABLED_KEY]: false });
    const sendResponse = vi.fn();

    harness.messageListeners[0](
      {
        action: DOWNLOAD_ACTION,
        images: [{ url: 'https://cdn.example.com/one.jpg' }],
        slug: 'POST',
      },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );
    await flushAsync();

    expect(harness.downloadsDownload).not.toHaveBeenCalled();
    expect(sendResponse).toHaveBeenCalledWith({ queued: 0 });
  });

  it('continues after an individual download failure', async () => {
    const harness = await setupBackground();
    harness.downloadsDownload.mockRejectedValueOnce(new Error('denied'));
    const sendResponse = vi.fn();

    harness.messageListeners[0](
      {
        action: DOWNLOAD_ACTION,
        images: [
          { url: 'https://cdn.example.com/fails.jpg' },
          { url: 'https://cdn.example.com/works.jpg' },
        ],
        slug: 'POST',
      },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );
    await flushAsync();

    expect(harness.downloadsDownload).toHaveBeenCalledTimes(2);
    expect(sendResponse).toHaveBeenCalledWith({ queued: 1 });
  });

  it('ignores unknown runtime actions', async () => {
    const harness = await setupBackground();
    const sendResponse = vi.fn();

    const result = harness.messageListeners[0](
      { action: 'UNKNOWN' },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );

    expect(result).toBeUndefined();
    expect(sendResponse).not.toHaveBeenCalled();
  });
});
