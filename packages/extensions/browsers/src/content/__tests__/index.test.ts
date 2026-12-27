import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  BLOCK_REELS_KEY,
  BLOCK_SPONSORED_KEY,
  COLLECT_AT_POINT_ACTION,
  COLLECT_PAGE_ACTION,
  DOWNLOAD_ACTION,
  ENABLED_KEY,
} from '@/shared/messages';

vi.mock('@/features/blocker/blocker', () => ({
  applyFeedFilters: vi.fn(),
  enforceReelPageBlock: vi.fn(() => false),
  startFeedBlocker: vi.fn(),
}));

vi.mock('@/features/floating-widget/widget', () => ({
  mountFloatingWidget: vi.fn(),
}));

type SendResponse = (response?: unknown) => void;
type RuntimeMessageListener = (
  message: unknown,
  sender: chrome.runtime.MessageSender,
  sendResponse: SendResponse
) => void;
type StorageChangeListener = (
  changes: Record<string, { newValue?: unknown }>,
  area: string
) => void;

beforeAll(() => {
  Element.prototype.getBoundingClientRect = () =>
    ({
      width: 100,
      height: 100,
      top: 0,
      left: 0,
      right: 100,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
});

const createContentHarness = (storedValues: Record<string, unknown> = {}) => {
  const messageListeners: RuntimeMessageListener[] = [];
  const storageListeners: StorageChangeListener[] = [];
  const runtime = {
    lastError: undefined as { message?: string } | undefined,
    sendMessage: vi.fn(
      (_message: unknown, callback: (result: unknown) => void) => {
        callback({ queued: 2 });
      }
    ),
    onMessage: {
      addListener: vi.fn((listener: RuntimeMessageListener) => {
        messageListeners.push(listener);
      }),
    },
  };
  const storageGet = vi.fn(
    (_keys: unknown, callback: (result: Record<string, unknown>) => void) => {
      callback({
        [ENABLED_KEY]: true,
        [BLOCK_REELS_KEY]: true,
        [BLOCK_SPONSORED_KEY]: true,
        ...storedValues,
      });
    }
  );

  const storageSet = vi.fn();
  const api = {
    runtime,
    storage: {
      sync: {
        get: storageGet,
        set: storageSet,
      },
      onChanged: {
        addListener: vi.fn((listener: StorageChangeListener) => {
          storageListeners.push(listener);
        }),
      },
    },
  };

  return {
    api,
    messageListeners,
    runtime,
    storageGet,
    storageListeners,
    storageSet,
  };
};

const setupContent = async (
  options: {
    storageError?: boolean;
    storageValues?: Record<string, unknown>;
  } = {}
): Promise<{
  applyFeedFilters: ReturnType<typeof vi.fn>;
  enforceReelPageBlock: ReturnType<typeof vi.fn>;
  messageListeners: RuntimeMessageListener[];
  mountFloatingWidget: ReturnType<typeof vi.fn>;
  startFeedBlocker: ReturnType<typeof vi.fn>;
  storageGet: ReturnType<typeof vi.fn>;
  storageSet: ReturnType<typeof vi.fn>;
  runtimeSendMessage: ReturnType<typeof vi.fn>;
  storageListeners: StorageChangeListener[];
  widgetController: {
    setStatus: ReturnType<typeof vi.fn>;
    unmount: ReturnType<typeof vi.fn>;
    updateSettings: ReturnType<typeof vi.fn>;
  };
}> => {
  vi.resetModules();
  const harness = createContentHarness(options.storageValues);
  if (options.storageError) {
    harness.runtime.lastError = { message: 'storage unavailable' };
  }
  vi.stubGlobal('chrome', harness.api);
  const widget = await import('@/features/floating-widget/widget');
  const widgetController = {
    setStatus: vi.fn(),
    unmount: vi.fn(),
    updateSettings: vi.fn(),
  };
  (widget.mountFloatingWidget as ReturnType<typeof vi.fn>).mockReturnValue(
    widgetController
  );
  const blocker = await import('@/features/blocker/blocker');
  (blocker.enforceReelPageBlock as ReturnType<typeof vi.fn>).mockReturnValue(
    false
  );
  await import('@/content/index');

  return {
    applyFeedFilters: blocker.applyFeedFilters as ReturnType<typeof vi.fn>,
    enforceReelPageBlock: blocker.enforceReelPageBlock as ReturnType<
      typeof vi.fn
    >,
    messageListeners: harness.messageListeners,
    mountFloatingWidget: widget.mountFloatingWidget as ReturnType<typeof vi.fn>,
    startFeedBlocker: blocker.startFeedBlocker as ReturnType<typeof vi.fn>,
    storageGet: harness.storageGet as ReturnType<typeof vi.fn>,
    storageSet: harness.storageSet as ReturnType<typeof vi.fn>,
    runtimeSendMessage: harness.runtime.sendMessage as ReturnType<typeof vi.fn>,
    storageListeners: harness.storageListeners,
    widgetController,
  };
};

const renderPost = (): void => {
  document.body.innerHTML = `
    <article>
      <a href="/p/POST123/"></a>
      <img src="https://cdn.example.com/photo.jpg" alt="photo">
      <video src="https://cdn.example.com/video.mp4"></video>
    </article>`;
};

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('content entrypoint', () => {
  it('loads settings, starts the feed blocker, and mounts the widget', async () => {
    const harness = await setupContent();

    expect(harness.storageGet).toHaveBeenCalledWith(
      [ENABLED_KEY, BLOCK_REELS_KEY, BLOCK_SPONSORED_KEY],
      expect.any(Function)
    );
    expect(harness.startFeedBlocker).toHaveBeenCalledWith(expect.any(Function));
    const getFlags = harness.startFeedBlocker.mock.calls[0][0] as () => {
      reels: boolean;
      sponsored: boolean;
    };
    expect(getFlags()).toEqual({ reels: true, sponsored: true });
    expect(harness.mountFloatingWidget).toHaveBeenCalledTimes(1);
  });

  it('initializes the widget and feed blocker from stored settings', async () => {
    const harness = await setupContent({
      storageValues: {
        [BLOCK_REELS_KEY]: false,
        [BLOCK_SPONSORED_KEY]: false,
      },
    });

    expect(harness.mountFloatingWidget).toHaveBeenCalledWith(
      expect.any(Object),
      { enabled: true, blockReels: false, blockSponsored: false }
    );
    const getFlags = harness.startFeedBlocker.mock.calls[0][0] as () => {
      reels: boolean;
      sponsored: boolean;
    };
    expect(getFlags()).toEqual({ reels: false, sponsored: false });
  });

  it('uses default feed filter settings when storage cannot be read', async () => {
    const harness = await setupContent({ storageError: true });

    const getFlags = harness.startFeedBlocker.mock.calls[0][0] as () => {
      reels: boolean;
      sponsored: boolean;
    };
    expect(getFlags()).toEqual({ reels: true, sponsored: true });
  });

  it('updates enabled state and feed filters from sync storage changes', async () => {
    const harness = await setupContent();
    const listener = harness.storageListeners[0];
    const initialCalls = harness.applyFeedFilters.mock.calls.length;

    listener({ [BLOCK_REELS_KEY]: { newValue: false } }, 'local');
    expect(harness.applyFeedFilters).toHaveBeenCalledTimes(initialCalls);

    listener(
      {
        [ENABLED_KEY]: { newValue: false },
        [BLOCK_REELS_KEY]: { newValue: false },
        [BLOCK_SPONSORED_KEY]: { newValue: true },
      },
      'sync'
    );

    expect(harness.applyFeedFilters).toHaveBeenLastCalledWith(document, {
      reels: false,
      sponsored: true,
    });

    renderPost();
    const sendResponse = vi.fn();
    harness.messageListeners[0](
      { action: COLLECT_PAGE_ACTION },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );
    expect(sendResponse).toHaveBeenCalledWith({ images: [], slug: '' });
  });

  it('collects page media while enabled', async () => {
    const harness = await setupContent();
    renderPost();
    const sendResponse = vi.fn();

    harness.messageListeners[0](
      { action: COLLECT_PAGE_ACTION },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );

    expect(sendResponse).toHaveBeenCalledWith({
      images: [
        {
          url: 'https://cdn.example.com/photo.jpg',
          alt: 'photo',
          kind: 'image',
        },
        { url: 'https://cdn.example.com/video.mp4', kind: 'video' },
      ],
      slug: 'POST123',
    });
  });

  it('uses the last context-menu position for post collection', async () => {
    const harness = await setupContent();
    renderPost();
    const image = document.querySelector('img')!;
    document.elementFromPoint = () => image;
    document.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        clientX: 30,
        clientY: 40,
      })
    );
    const sendResponse = vi.fn();

    harness.messageListeners[0](
      { action: COLLECT_AT_POINT_ACTION },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );

    expect(sendResponse).toHaveBeenCalledWith({
      images: [
        {
          url: 'https://cdn.example.com/photo.jpg',
          alt: 'photo',
          kind: 'image',
        },
        { url: 'https://cdn.example.com/video.mp4', kind: 'video' },
      ],
      slug: 'POST123',
    });
  });

  it('uses explicit coordinates and the requested image or video scope', async () => {
    const harness = await setupContent();
    renderPost();
    const image = document.querySelector('img')!;
    const video = document.querySelector('video')!;
    const imageResponse = vi.fn();
    const videoResponse = vi.fn();

    document.elementFromPoint = () => image;
    harness.messageListeners[0](
      { action: COLLECT_AT_POINT_ACTION, x: 5, y: 6, scope: 'image' },
      {} as chrome.runtime.MessageSender,
      imageResponse
    );
    document.elementFromPoint = () => video;
    harness.messageListeners[0](
      { action: COLLECT_AT_POINT_ACTION, x: 5, y: 6, scope: 'video' },
      {} as chrome.runtime.MessageSender,
      videoResponse
    );

    expect(imageResponse).toHaveBeenCalledWith({
      images: [
        {
          url: 'https://cdn.example.com/photo.jpg',
          alt: 'photo',
          kind: 'image',
        },
      ],
      slug: 'POST123',
    });
    expect(videoResponse).toHaveBeenCalledWith({
      images: [{ url: 'https://cdn.example.com/video.mp4', kind: 'video' }],
      slug: 'POST123',
    });
  });

  it('returns empty collection results when no point or media is available', async () => {
    const harness = await setupContent();
    const missingPointResponse = vi.fn();
    const missingMediaResponse = vi.fn();

    harness.messageListeners[0](
      { action: COLLECT_AT_POINT_ACTION },
      {} as chrome.runtime.MessageSender,
      missingPointResponse
    );
    document.elementFromPoint = () => null;
    harness.messageListeners[0](
      { action: COLLECT_AT_POINT_ACTION, x: 5, y: 6 },
      {} as chrome.runtime.MessageSender,
      missingMediaResponse
    );

    expect(missingPointResponse).toHaveBeenCalledWith({ images: [], slug: '' });
    expect(missingMediaResponse).toHaveBeenCalledWith({ images: [], slug: '' });
  });

  it('skips feed filtering when reel page enforcement blocks the page', async () => {
    const harness = await setupContent();
    harness.applyFeedFilters.mockClear();
    harness.enforceReelPageBlock.mockClear();
    harness.enforceReelPageBlock.mockReturnValue(true);
    const actions = harness.mountFloatingWidget.mock.calls[0][0] as {
      updateSetting: (key: string, value: boolean) => void;
    };

    actions.updateSetting('blockReels', true);

    expect(harness.enforceReelPageBlock).toHaveBeenCalledWith({
      reels: true,
      sponsored: true,
    });
    expect(harness.applyFeedFilters).not.toHaveBeenCalled();
  });

  it('syncs widget settings into sync storage and feed filters', async () => {
    const harness = await setupContent();

    expect(harness.mountFloatingWidget).toHaveBeenCalledWith(
      {
        downloadPage: expect.any(Function),
        updateSetting: expect.any(Function),
      },
      { enabled: true, blockReels: true, blockSponsored: true }
    );
    expect(harness.widgetController.updateSettings).toHaveBeenCalledWith({
      enabled: true,
      blockReels: true,
      blockSponsored: true,
    });

    const actions = harness.mountFloatingWidget.mock.calls[0][0] as {
      updateSetting: (key: string, value: boolean) => void;
    };
    actions.updateSetting('blockReels', false);
    expect(harness.storageSet).toHaveBeenCalledWith({ blockReels: false });
    expect(harness.applyFeedFilters).toHaveBeenLastCalledWith(document, {
      reels: false,
      sponsored: true,
    });

    actions.updateSetting('enabled', false);
    expect(harness.storageSet).toHaveBeenCalledWith({ enabled: false });
  });

  it('downloads all page media from the widget action', async () => {
    const harness = await setupContent();
    renderPost();
    const actions = harness.mountFloatingWidget.mock.calls[0][0] as {
      downloadPage: () => void;
    };

    actions.downloadPage();
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });

    expect(harness.runtimeSendMessage).toHaveBeenCalledWith(
      {
        action: DOWNLOAD_ACTION,
        images: [
          {
            url: 'https://cdn.example.com/photo.jpg',
            alt: 'photo',
            kind: 'image',
          },
          { url: 'https://cdn.example.com/video.mp4', kind: 'video' },
        ],
        slug: 'POST123',
      },
      expect.any(Function)
    );
    expect(harness.widgetController.setStatus).toHaveBeenLastCalledWith(
      'Queued 2 download(s) → Downloads/Instagram/',
      false
    );
  });

  it('ignores unknown runtime actions', async () => {
    const harness = await setupContent();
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
