/**
 * Page-level screen reader announcements (docs/format-and-announce.spec.md, Part 2 and decisions
 * H–N): two visually hidden live regions in the light DOM, `role="status"` and `role="alert"`,
 * created on first use, kept in the topmost modal dialog while one is open. Public through
 * `gesso-ui/announce`.
 *
 * Stage 3 scaffold: the API and its types. The regions, the clear-then-set reveal, replacing,
 * clearing after `clearAfter`, and following modal dialogs come in Stage 4.
 */
import type { GsLanguage } from './format.js';

/** Options for `announce()`. */
export interface GsAnnounceOptions {
  /**
   * `'polite'` (default, `role="status"`) waits for the screen reader to finish speaking;
   * `'assertive'` (`role="alert"`) interrupts it. Use `'assertive'` for failures only.
   */
  politeness?: 'polite' | 'assertive';
  /** The message's language: an element whose language to use, or a tag. Default: the page's. */
  lang?: GsLanguage;
  /** Milliseconds the message stays in the region once set. Default 7000; 0 keeps it until the next call. */
  clearAfter?: number;
}

/**
 * Has screen readers speak `message` without moving focus. Each call clears the region and sets
 * the message two frames later, so the same message is read again; a call made before the
 * previous message was set replaces it. An empty message only clears.
 *
 * @param message - The text to speak.
 * @param options - Politeness, language, and how long the message stays.
 * @returns A promise that resolves once the message is in the region, or a later call replaced it.
 */
export function announce(message: string, options: GsAnnounceOptions = {}): Promise<void> {
  void message;
  void options;
  return Promise.resolve();
}

/** Empties both regions and cancels a message not yet set (a view whose message no longer applies). */
export function clearAnnouncements(): void {
  // Stage 4.
}
