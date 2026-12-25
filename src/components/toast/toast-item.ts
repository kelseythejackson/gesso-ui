/**
 * Package-internal contract between `sta-toast-region` and `sta-toast`, so neither module
 * imports the other's class (no import cycle; Tag's `tag-item.ts` rule). Not exported from the
 * package.
 */

/** On a toast: the region says whether it waits behind `max` (`:state(queued)`). */
export const toastQueued = Symbol('staple.toastQueued');

/** On a toast: the region's pause state (hover over it, focus inside it, page hidden). */
export const toastPaused = Symbol('staple.toastPaused');

/** On a toast: whether it is shown (open and not queued). */
export const toastShown = Symbol('staple.toastShown');

/** On a toast: set by `region.toast()`, so the toast removes itself once it has closed. */
export const toastRemoveOnClose = Symbol('staple.toastRemoveOnClose');

/** On a region: a toast in it opened or closed, so the region recomputes which toasts show. */
export const toastChanged = Symbol('staple.toastChanged');

/** On a region: where focus was before the hotkey moved it into the region, if anywhere. */
export const toastHotkeyOrigin = Symbol('staple.toastHotkeyOrigin');

/**
 * @internal
 * Test hooks on a toast, as Carousel's `rotationTick`: `[toastTimer]()` reports the timer, and
 * `[toastTimeout]()` closes the toast as the timer would, so tests needn't wait five seconds.
 */
export const toastTimer = Symbol('staple.toastTimer');
export const toastTimeout = Symbol('staple.toastTimeout');

/** What `[toastTimer]()` reports. */
export interface ToastTimerState {
  /** Milliseconds left, or `undefined` when the toast isn't timed. */
  remaining: number | undefined;
  /** Whether the countdown is running (timed and not paused). */
  running: boolean;
}

/** What the region needs from a toast. */
export interface ToastItem extends HTMLElement {
  open: boolean;
  [toastQueued](queued: boolean): void;
  [toastPaused](paused: boolean): void;
  [toastShown](): boolean;
  [toastRemoveOnClose]: boolean;
  focus(options?: FocusOptions): void;
}

/** What a toast needs from its region. */
export interface ToastRegionItem extends HTMLElement {
  [toastChanged](): void;
  [toastHotkeyOrigin](): Element | null;
}

export function isToastItem(node: unknown): node is ToastItem {
  return node instanceof HTMLElement && toastQueued in node;
}

export function isToastRegionItem(node: unknown): node is ToastRegionItem {
  return node instanceof HTMLElement && toastChanged in node;
}

/**
 * Set while a region moves itself into or out of a modal dialog (decision E). Where
 * `moveBefore()` is missing (WebKit), the move disconnects and reconnects the toasts, which must
 * not take that for a new toast and announce it again.
 */
export const regionMove = { active: false };
