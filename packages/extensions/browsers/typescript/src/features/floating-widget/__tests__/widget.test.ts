import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FLOATING_WIDGET_ID,
  mountFloatingWidget,
} from '@/features/floating-widget/widget';
import type { FloatingWidgetActions } from '@/features/floating-widget/widget';

const nextTick = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

const createActions = (): FloatingWidgetActions => ({
  backToTop: vi.fn(),
  refresh: vi.fn(),
  downloadPage: vi.fn(),
  updateSetting: vi.fn(),
});

const shadow = (): ShadowRoot =>
  document.getElementById(FLOATING_WIDGET_ID)?.shadowRoot as ShadowRoot;

beforeEach(() => {
  document.body.innerHTML = '';
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('mountFloatingWidget', () => {
  it('adds a fixed top-right circle with hidden quick actions', () => {
    const controller = mountFloatingWidget(createActions());

    const host = document.getElementById(FLOATING_WIDGET_ID);
    expect(host).not.toBeNull();
    expect(host?.parentElement).toBe(document.body);
    expect(host?.style.position).toBe('fixed');
    expect(host?.style.top).toBe('20px');
    expect(host?.style.right).toBe('20px');
    expect(host?.style.bottom).not.toBe('20px');

    const widget = shadow().querySelector('.widget');
    const launcher = shadow().querySelector<HTMLButtonElement>('.launcher');
    const panel = shadow().querySelector<HTMLElement>('.panel');
    expect(widget?.classList.contains('expanded')).toBe(false);
    expect(launcher?.textContent).toBe('☰');
    expect(launcher?.getAttribute('aria-expanded')).toBe('false');
    expect(panel?.hidden).toBe(true);

    const buttons = [
      ...shadow().querySelectorAll('.quick-row button'),
    ] as HTMLButtonElement[];
    expect(buttons.map((button) => button.textContent?.trim())).toEqual([
      '↑Back to Top',
      '⟳Refresh',
    ]);
    expect(buttons.map((button) => button.type)).toEqual(['button', 'button']);

    controller.unmount();
    expect(document.getElementById(FLOATING_WIDGET_ID)).toBeNull();
  });

  it('runs quick actions when their buttons are clicked', () => {
    const actions = createActions();
    const controller = mountFloatingWidget(actions);

    shadow()
      .querySelector<HTMLButtonElement>('button[data-action="backToTop"]')
      ?.click();
    shadow()
      .querySelector<HTMLButtonElement>('button[data-action="refresh"]')
      ?.click();

    expect(actions.backToTop).toHaveBeenCalledTimes(1);
    expect(actions.refresh).toHaveBeenCalledTimes(1);

    controller.unmount();
  });

  it('expands on hover and collapses when the mouse leaves', () => {
    const controller = mountFloatingWidget(createActions());
    const host = document.getElementById(FLOATING_WIDGET_ID) as HTMLElement;
    const widget = shadow().querySelector('.widget');
    const panel = shadow().querySelector<HTMLElement>('.panel');
    const launcher = shadow().querySelector<HTMLButtonElement>('.launcher');

    expect(panel?.hidden).toBe(true);

    host.dispatchEvent(new MouseEvent('mouseenter'));
    expect(widget?.classList.contains('expanded')).toBe(true);
    expect(panel?.hidden).toBe(false);
    expect(launcher?.getAttribute('aria-expanded')).toBe('true');

    host.dispatchEvent(new MouseEvent('mouseleave'));
    expect(widget?.classList.contains('expanded')).toBe(false);
    expect(panel?.hidden).toBe(true);
    expect(launcher?.getAttribute('aria-expanded')).toBe('false');

    controller.unmount();
  });

  it('also toggles expansion from the launcher for touch and keyboard users', () => {
    const controller = mountFloatingWidget(createActions());
    const widget = shadow().querySelector('.widget');
    const panel = shadow().querySelector<HTMLElement>('.panel');
    const launcher = shadow().querySelector<HTMLButtonElement>('.launcher');

    launcher?.click();
    expect(widget?.classList.contains('expanded')).toBe(true);
    expect(panel?.hidden).toBe(false);

    launcher?.click();
    expect(widget?.classList.contains('expanded')).toBe(false);
    expect(panel?.hidden).toBe(true);

    controller.unmount();
  });

  it('expands while focused and collapses after focus leaves the widget', async () => {
    const controller = mountFloatingWidget(createActions());
    const widget = shadow().querySelector('.widget') as HTMLElement;
    const panel = shadow().querySelector<HTMLElement>('.panel');

    widget.dispatchEvent(new FocusEvent('focusin'));
    expect(widget.classList.contains('expanded')).toBe(true);
    expect(panel?.hidden).toBe(false);

    widget.dispatchEvent(new FocusEvent('focusout'));
    await nextTick();
    expect(widget.classList.contains('expanded')).toBe(false);
    expect(panel?.hidden).toBe(true);

    controller.unmount();
  });

  it('runs the download action from the control panel', () => {
    const actions = createActions();
    const controller = mountFloatingWidget(actions);

    shadow()
      .querySelector<HTMLButtonElement>('button[data-action="downloadPage"]')
      ?.click();

    expect(actions.downloadPage).toHaveBeenCalledTimes(1);

    controller.unmount();
  });

  it('initializes, updates, and reports widget settings', () => {
    const actions = createActions();
    const controller = mountFloatingWidget(actions, {
      enabled: false,
      blockReels: true,
      blockSponsored: false,
    });
    const input = (key: string): HTMLInputElement =>
      shadow().querySelector<HTMLInputElement>(
        `input[data-setting="${key}"]`
      ) as HTMLInputElement;

    expect(input('enabled').checked).toBe(false);
    expect(input('blockReels').checked).toBe(true);
    expect(input('blockSponsored').checked).toBe(false);

    controller.updateSettings({ enabled: true, blockSponsored: true });
    expect(input('enabled').checked).toBe(true);
    expect(input('blockReels').checked).toBe(true);
    expect(input('blockSponsored').checked).toBe(true);

    input('blockReels').click();
    expect(actions.updateSetting).toHaveBeenCalledWith('blockReels', false);

    controller.unmount();
  });

  it('exposes status text for widget actions', () => {
    const controller = mountFloatingWidget(createActions());
    const status = shadow().querySelector<HTMLElement>('.status');

    controller.setStatus('Queued 2 download(s)');
    expect(status?.textContent).toBe('Queued 2 download(s)');
    expect(status?.classList.contains('error')).toBe(false);

    controller.setStatus('No media found.', true);
    expect(status?.textContent).toBe('No media found.');
    expect(status?.classList.contains('error')).toBe(true);

    controller.unmount();
  });

  it('restores the widget if page rendering removes it', async () => {
    const controller = mountFloatingWidget(createActions());
    const host = document.getElementById(FLOATING_WIDGET_ID);

    host?.remove();
    await nextTick();

    expect(host?.isConnected).toBe(true);
    expect(document.getElementById(FLOATING_WIDGET_ID)).toBe(host);

    controller.unmount();
  });

  it('smoothly scrolls to the top with the default back-to-top action', () => {
    const scrollTo = vi
      .spyOn(window, 'scrollTo')
      .mockImplementation(() => undefined);
    const controller = mountFloatingWidget();

    shadow()
      .querySelector<HTMLButtonElement>('button[data-action="backToTop"]')
      ?.click();

    expect(scrollTo).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });

    controller.unmount();
  });

  it('moves into a replacement body element', async () => {
    const controller = mountFloatingWidget(createActions());
    const host = document.getElementById(FLOATING_WIDGET_ID);
    const replacementBody = document.createElement('body');

    document.documentElement.replaceChild(replacementBody, document.body);
    await nextTick();

    expect(host?.parentElement).toBe(replacementBody);

    controller.unmount();
  });

  it('replaces a stale widget instead of duplicating it', async () => {
    mountFloatingWidget(createActions());
    const controller = mountFloatingWidget(createActions());

    await nextTick();

    expect(document.querySelectorAll(`#${FLOATING_WIDGET_ID}`)).toHaveLength(1);

    controller.unmount();
  });
});
