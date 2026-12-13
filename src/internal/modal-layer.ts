/**
 * Package-internal record of open modal dialogs, so a toast region can join the topmost one: an
 * element outside an open modal dialog is inert (no focus, no clicks, and in Chromium, not in the
 * accessibility tree), even in the top layer (toast.spec.md decision E, measured).
 *
 * Gesso dialogs register themselves while modal (`dialog-base.ts`), and a region joins them
 * through their hidden `layer` slot (Toast's region, the announcer's). A native `<dialog>` in the light DOM can't register, so it is
 * found with `:modal` when asked, and joined as a plain child.
 */

/** Where a region goes: the element it becomes a child of, and the slot it takes there. */
export interface ModalLayer {
  container: Element;
  /** The `slot` attribute to set, or `null` for a native `<dialog>`. */
  slot: string | null;
}

/** Each layer's order of opening; the highest is the topmost. */
const order = new Map<Element, number>();
let counter = 0;
const gsLayers = new Set<Element>();
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of [...listeners]) listener();
}

/** A Gesso dialog became modal. Does nothing if it already was. */
export function enterModalLayer(host: Element): void {
  if (gsLayers.has(host)) return;
  gsLayers.add(host);
  order.set(host, ++counter);
  notify();
}

/** A Gesso dialog stopped being modal (closed or removed). */
export function leaveModalLayer(host: Element): void {
  if (!gsLayers.delete(host)) return;
  order.delete(host);
  notify();
}

/** Calls `listener` whenever a Gesso dialog opens or closes; returns the unsubscribe function. */
export function onModalLayerChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * The topmost open modal layer, or `null`. Native dialogs are ordered by when they were first
 * seen modal here, so a native dialog opened over a Gesso one counts as above it once a region
 * asks.
 */
export function topModalLayer(): ModalLayer | null {
  for (const dialog of document.querySelectorAll('dialog')) {
    const modal = dialog.open && dialog.matches(':modal');
    if (modal && !order.has(dialog)) order.set(dialog, ++counter);
    else if (!modal && !gsLayers.has(dialog)) order.delete(dialog);
  }
  let top: Element | null = null;
  let topOrder = -1;
  for (const [layer, n] of order) {
    const alive = gsLayers.has(layer) || (layer.isConnected && layer.matches('dialog:modal'));
    if (!alive) {
      order.delete(layer);
      continue;
    }
    if (n > topOrder) {
      top = layer;
      topOrder = n;
    }
  }
  if (!top) return null;
  return { container: top, slot: gsLayers.has(top) ? 'layer' : null };
}
