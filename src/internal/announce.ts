/**
 * Page-level screen reader announcements (docs/format-and-announce.spec.md, Part 2 and decisions
 * H–N): two visually hidden live regions in the light DOM, `role="status"` and `role="alert"`, in
 * one `<div data-sta-announcer>` container. Public through `staple-ui/announce`.
 *
 * - Nothing exists until the first `announce()`. The container is created empty, and every message
 *   is set two frames after its region is cleared, so the region is in the tree before its content
 *   changes and a repeated message is read again (decision I; Alert's and Copy Button's rules).
 * - A call made before the previous message was set replaces it (decision J); a set message is
 *   cleared after `clearAfter` milliseconds (default 7000).
 * - The container sits at the end of `<body>`, or in the topmost modal dialog while one is open,
 *   since content outside a modal is inert (decision K, Toast's rule through `modal-layer.ts`). Both
 *   regions are emptied before each move; `moveBefore()` is used where it exists.
 * - Live regions in every engine; `ariaNotify()` waits for Stage 9 (decision H).
 */
import { resolveLanguage, type StaLanguage } from './format.js';
import { onModalLayerChange, topModalLayer } from './modal-layer.js';

/** Options for `announce()`. */
export interface StaAnnounceOptions {
  /**
   * `'polite'` (default, `role="status"`) waits for the screen reader to finish speaking;
   * `'assertive'` (`role="alert"`) interrupts it. Use `'assertive'` for failures only.
   */
  politeness?: 'polite' | 'assertive';
  /** The message's language: an element whose language to use, or a tag. Default: the page's. */
  lang?: StaLanguage;
  /** Milliseconds the message stays in the region once set. Default 7000; 0 keeps it until the next call. */
  clearAfter?: number;
}

/** How long a set message stays by default (decision J). */
const DEFAULT_CLEAR_AFTER = 7000;

interface Announcer {
  container: HTMLElement;
  polite: HTMLElement;
  assertive: HTMLElement;
  /** The modal dialog the container is in, or `null` at the end of `<body>`. */
  layer: Element | null;
}

/** One announcer per document (an iframe's document gets its own). */
const announcers = new WeakMap<Document, Announcer>();
/** Every announcer made, so `clearAnnouncements()` reaches iframes' too; dropped once disconnected. */
const known = new Set<Announcer>();

/** The message waiting for its two frames, if any: a later call replaces it (decision J). */
let pending: { id: number; resolve: () => void } | null = null;
let nextId = 0;
/** Each region's `clearAfter` timer. */
const clearTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
let unsubscribe: (() => void) | null = null;

/**
 * Keeps an element rendered: a page rule such as `[role='status'] { display: none }` would take a
 * region out of the accessibility tree and silence it. Inline styles beat author rules that don't
 * use `!important` (decision N; found in Stage 6).
 */
function keepRendered(el: HTMLElement): void {
  Object.assign(el.style, { display: 'block', visibility: 'visible' });
}

/** The visually hidden technique (1px box, clipped), written through `element.style` (decision N). */
function hide(el: HTMLElement): void {
  keepRendered(el);
  Object.assign(el.style, {
    position: 'absolute',
    inlineSize: '1px',
    blockSize: '1px',
    margin: '-1px',
    padding: '0',
    border: '0',
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  });
}

function createAnnouncer(doc: Document): Announcer {
  const container = doc.createElement('div');
  container.dataset.staAnnouncer = '';
  hide(container);
  const polite = doc.createElement('div');
  polite.setAttribute('role', 'status');
  const assertive = doc.createElement('div');
  assertive.setAttribute('role', 'alert');
  keepRendered(polite);
  keepRendered(assertive);
  container.append(polite, assertive);
  doc.body.append(container);
  return { container, polite, assertive, layer: null };
}

/** The document's announcer, created (or re-created after a page removed it) on demand. */
function announcerFor(doc: Document): Announcer {
  let announcer = announcers.get(doc);
  if (!announcer || !announcer.container.isConnected) {
    if (announcer) clearRegions(announcer);
    if (announcer) known.delete(announcer);
    announcer = createAnnouncer(doc);
    announcers.set(doc, announcer);
    known.add(announcer);
  }
  if (doc === document) {
    unsubscribe ??= onModalLayerChange(placeInLayer);
    placeInLayer();
  }
  return announcer;
}

/** Empties both regions and stops their timers. */
function clearRegions(announcer: Announcer): void {
  for (const region of [announcer.polite, announcer.assertive]) {
    clearTimeout(clearTimers.get(region));
    clearTimers.delete(region);
    region.textContent = '';
  }
}

/** Moves `node` into `parent` before `before`, with `moveBefore()` where it exists. */
function move(parent: Node, node: Node, before: Node | null): void {
  const movable = parent as Node & { moveBefore?(node: Node, child: Node | null): void };
  if (typeof movable.moveBefore === 'function') {
    try {
      movable.moveBefore(node, before);
      return;
    } catch {
      // Fall through to an ordinary insert.
    }
  }
  parent.insertBefore(node, before);
}

/**
 * Puts the container in the topmost modal dialog, or back at the end of `<body>` (decision K).
 * Called when a Staple dialog opens or closes, when a native dialog the container is in closes,
 * and on every `announce()` (a native dialog opened since can't tell the module).
 */
function placeInLayer(): void {
  const announcer = announcers.get(document);
  if (!announcer?.container.isConnected) return;
  const target = topModalLayer();
  const layer = target?.container ?? null;
  if (layer === announcer.layer && (layer || announcer.container.parentNode === document.body)) {
    return;
  }
  const { container } = announcer;
  // A region moved with its text in it may be read again (Toast row).
  clearRegions(announcer);
  if (announcer.layer?.localName === 'dialog') {
    announcer.layer.removeEventListener('close', placeInLayer);
  }
  if (target) {
    if (target.slot) container.setAttribute('slot', target.slot);
    else container.removeAttribute('slot');
    move(target.container, container, null);
    if (target.container.localName === 'dialog') {
      target.container.addEventListener('close', placeInLayer);
    }
  } else {
    container.removeAttribute('slot');
    move(document.body, container, null);
  }
  announcer.layer = layer;
}

/** Ends the pending message, if any, resolving its promise. */
function cancelPending(): void {
  pending?.resolve();
  pending = null;
}

/**
 * Has screen readers speak `message` without moving focus. Each call clears the region and sets
 * the message two frames later, so the same message is read again; a call made before the
 * previous message was set replaces it. An empty message only clears.
 *
 * @param message - The text to speak.
 * @param options - Politeness, language, and how long the message stays.
 * @returns A promise that resolves once the message is in the region, or a later call replaced it.
 * @example
 * announce('20 results');
 * announce("Couldn't save. Check your connection.", { politeness: 'assertive' });
 */
export function announce(message: string, options: StaAnnounceOptions = {}): Promise<void> {
  // A node-type check, not `instanceof`: an element from an iframe belongs to another realm.
  const lang = options.lang;
  // A document with no <body> (a removed iframe's, an XML document) can't hold the regions.
  const own =
    typeof lang === 'object' && lang.nodeType === Node.ELEMENT_NODE ? lang.ownerDocument : null;
  const doc = own?.body ? own : document;
  const announcer = announcerFor(doc);
  const region = options.politeness === 'assertive' ? announcer.assertive : announcer.polite;
  cancelPending();
  clearTimeout(clearTimers.get(region));
  clearTimers.delete(region);
  region.textContent = '';
  const text = String(message ?? '').trim();
  if (!text) return Promise.resolve();

  const language = resolveLanguage(lang);
  const clearAfter = options.clearAfter ?? DEFAULT_CLEAR_AFTER;
  const id = ++nextId;
  return new Promise<void>((resolve) => {
    pending = { id, resolve };
    const view = doc.defaultView ?? window;
    view.requestAnimationFrame(() => {
      view.requestAnimationFrame(() => {
        if (pending?.id !== id) return;
        pending = null;
        // The region may have been replaced if the page removed the container meanwhile.
        const live = announcerFor(doc);
        const target = region === announcer.assertive ? live.assertive : live.polite;
        if (language) target.setAttribute('lang', language);
        else target.removeAttribute('lang');
        target.textContent = text;
        if (clearAfter > 0) {
          clearTimers.set(
            target,
            setTimeout(() => {
              clearTimers.delete(target);
              if (target.textContent === text) target.textContent = '';
            }, clearAfter),
          );
        }
        resolve();
      });
    });
  });
}

/** Empties both regions and cancels a message not yet set (a view whose message no longer applies). */
export function clearAnnouncements(): void {
  cancelPending();
  for (const announcer of known) {
    if (announcer.container.isConnected) clearRegions(announcer);
    else known.delete(announcer);
  }
}
