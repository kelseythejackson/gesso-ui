import type { ReactiveController, ReactiveControllerHost } from 'lit';

/**
 * The locale registry (docs/localization.spec.md): every string a component shows or announces on
 * its own is a term here, translated by `registerTranslation()`. Each element picks its language
 * from its own `lang`, the nearest ancestor's (across shadow roots), or `<html lang>`, falling back
 * from a region (`fr-CA`) to its language (`fr`) to English, term by term (decision B). An
 * element's own attribute or formatter wins over the registry (decision C); components read terms
 * through `LocalizeController.term()`.
 */

/** Every built-in term, with its English text (decision D). */
export interface StaTranslationTerms {
  breadcrumb: string;
  carousel: string;
  slide: string;
  previousSlide: string;
  nextSlide: string;
  startSlideShow: string;
  stopSlideShow: string;
  chooseSlide: string;
  slideOf: (n: number, total: number) => string;
  chooseFromList: string;
  suggestions: (count: number) => string;
  copy: string;
  copied: string;
  copyFailed: string;
  close: string;
  showPassword: string;
  clear: string;
  opensInNewTab: string;
  externalSite: string;
  download: string;
  minimum: string;
  maximum: string;
  increase: string;
  decrease: string;
  sortedBy: (header: string, direction: 'ascending' | 'descending') => string;
  characterCount: (count: number, max: number) => string;
  charactersLeft: (remaining: number) => string;
  comparisonDivider: string;
  comparisonBefore: string;
  comparisonAfter: string;
  comparisonValue: (
    before: number,
    after: number,
    beforeLabel: string,
    afterLabel: string,
  ) => string;
  loading: string;
  chooseFiles: (multiple: boolean) => string;
  replaceFile: string;
  dropFiles: (multiple: boolean) => string;
  dropToAdd: (count?: number) => string;
  noFileChosen: (multiple: boolean) => string;
  filesChosen: (count: number) => string;
  chosenFiles: string;
  removeFile: (name: string) => string;
  filesAdded: (count: number) => string;
  fileRemoved: (name: string) => string;
  fileAlreadyChosen: (name: string) => string;
  fileRejected: (name: string, reason: 'type' | 'size' | 'count', limit: string) => string;
  /** A tag's remove button name, given the tag's text (tag.spec.md, Built-in text). */
  removeTag: (label: string) => string;
  /** A tag group's status after the user removes a tag, given the tag's text. */
  tagRemoved: (label: string) => string;
  /** A toast region's name, given its hotkey (`''` when off; toast.spec.md, Built-in text). */
  notifications: (hotkey: string) => string;
  /** A toast's close button name, given the toast's heading, else its message. */
  closeToast: (text: string) => string;
  /** A capped badge count's shown text, given the formatted maximum (badge.spec.md, decision J). */
  badgeOverflow: (max: string) => string;
  /** A pagination landmark's name (pagination.spec.md, decision E). */
  pagination: string;
  /** A page's name, given its formatted number ("Page 3"). */
  page: (page: string) => string;
  /** The visible text of a pagination's Previous control. */
  previous: string;
  /** The visible text of a pagination's Next control. */
  next: string;
  /** The name of a pagination's Previous control. */
  previousPage: string;
  /** The name of a pagination's Next control. */
  nextPage: string;
  /** A pagination's compact summary and status, given the formatted page and total. */
  pageOf: (page: string, total: string) => string;
  /** A command palette's name when it has no `label` (command-palette.spec.md, decision D). */
  commandPalette: string;
  /** A command palette field's placeholder. */
  searchCommands: string;
  /** A command palette's empty state when nothing matches. */
  noResults: string;
  /** A command palette's results status, given the number of matching items (decision H). */
  results: (count: number) => string;
  /** A toolbar's overflow toggle name (toolbar.spec.md, amendment of 2026-12-08). */
  moreControls: string;
  /** A color picker's trigger name, after the label (color-picker.spec.md, open question 11). */
  chooseColor: string;
  /** A color picker area's horizontal axis, after the label. */
  colorSaturation: string;
  /** A color picker area's vertical axis, after the label. */
  colorBrightness: string;
  /** A color picker's hue slider, after the label. */
  colorHue: string;
  /** A color picker's opacity slider, after the label. */
  colorOpacity: string;
  /** A color picker's swatch group. */
  colorSwatches: string;
  /** A color picker's eyedropper button. */
  pickFromScreen: string;
  /** A color picker's message for typed text that isn't a color (decision F). */
  colorInvalid: string;
  /** A steps list's name when it has no `label` (steps.spec.md, decision G). */
  steps: string;
  /** A completed step's status word, read after its label. */
  stepComplete: string;
  /** A step's status word when it isn't completed. */
  stepIncomplete: string;
  /** A step's status word when it has errors. */
  stepError: string;
  /** A steps list's compact summary and status, given the formatted step, total, and the label. */
  stepOf: (step: string, total: string, label: string) => string;
}

/** A translation: its language tag and name, and any terms (the rest fall back). */
export type StaTranslation = { $code: string; $name: string } & Partial<StaTranslationTerms>;

/** The built-in English, the last fallback for every term. */
const ENGLISH: StaTranslation & StaTranslationTerms = {
  $code: 'en',
  $name: 'English',
  breadcrumb: 'Breadcrumb',
  carousel: 'carousel',
  slide: 'slide',
  previousSlide: 'Previous slide',
  nextSlide: 'Next slide',
  startSlideShow: 'Start automatic slide show',
  stopSlideShow: 'Stop automatic slide show',
  chooseSlide: 'Choose slide to display',
  slideOf: (n, total) => `${n} of ${total}`,
  chooseFromList: 'Choose an option from the list.',
  suggestions: (count) =>
    count === 0 ? 'No suggestions' : count === 1 ? '1 suggestion' : `${count} suggestions`,
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: "Couldn't copy",
  close: 'Close',
  showPassword: 'Show password',
  clear: 'Clear',
  opensInNewTab: '(opens in a new tab)',
  externalSite: '(external site)',
  download: '(download)',
  minimum: 'Minimum',
  maximum: 'Maximum',
  increase: 'Increase',
  decrease: 'Decrease',
  sortedBy: (header, direction) => `Sorted by ${header}, ${direction}`,
  characterCount: (count, max) => `${count} of ${max} characters`,
  charactersLeft: (remaining) =>
    remaining <= 0
      ? 'No characters left'
      : remaining === 1
        ? '1 character left'
        : `${remaining} characters left`,
  comparisonDivider: 'Comparison divider',
  comparisonBefore: 'Before',
  comparisonAfter: 'After',
  comparisonValue: (before, after, beforeLabel, afterLabel) =>
    `${beforeLabel} ${before}%, ${afterLabel} ${after}%`,
  loading: 'Loading',
  chooseFiles: (multiple) => (multiple ? 'Choose files' : 'Choose file'),
  replaceFile: 'Replace file',
  dropFiles: (multiple) => (multiple ? 'Drop files here' : 'Drop a file here'),
  dropToAdd: (count) =>
    count === undefined
      ? 'Drop to add files'
      : count === 1
        ? 'Drop to add 1 file'
        : `Drop to add ${count} files`,
  noFileChosen: (multiple) => (multiple ? 'No files chosen' : 'No file chosen'),
  filesChosen: (count) => (count === 1 ? '1 file chosen' : `${count} files chosen`),
  chosenFiles: 'Chosen files',
  removeFile: (name) => `Remove ${name}`,
  filesAdded: (count) => (count === 1 ? '1 file added' : `${count} files added`),
  fileRemoved: (name) => `${name} removed`,
  fileAlreadyChosen: (name) => `${name} is already chosen`,
  fileRejected: (name, reason, limit) =>
    reason === 'type'
      ? `${name} wasn't added: not an accepted file type`
      : reason === 'size'
        ? `${name} wasn't added: larger than ${limit}`
        : `${name} wasn't added: no more than ${limit} files`,
  removeTag: (label) => `Remove ${label}`,
  tagRemoved: (label) => `${label} removed`,
  notifications: (hotkey) => (hotkey ? `Notifications (${hotkey})` : 'Notifications'),
  closeToast: (text) => `Close: ${text}`,
  badgeOverflow: (max) => `${max}+`,
  pagination: 'Pagination',
  page: (page) => `Page ${page}`,
  previous: 'Previous',
  next: 'Next',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  pageOf: (page, total) => `Page ${page} of ${total}`,
  commandPalette: 'Command palette',
  searchCommands: 'Search commands…',
  noResults: 'No results',
  results: (count) => (count === 0 ? 'No results' : count === 1 ? '1 result' : `${count} results`),
  moreControls: 'More controls',
  chooseColor: 'Choose color',
  colorSaturation: 'Saturation',
  colorBrightness: 'Brightness',
  colorHue: 'Hue',
  colorOpacity: 'Opacity',
  colorSwatches: 'Swatches',
  pickFromScreen: 'Pick a color from the screen',
  colorInvalid: 'Enter a color, such as #1e40af',
  steps: 'Progress',
  stepComplete: 'Completed',
  stepIncomplete: 'Not completed',
  stepError: 'Has errors',
  stepOf: (step, total, label) => `Step ${step} of ${total}: ${label}`,
};

/** What a page shares, however many copies of Staple it loads (decision E). */
interface Registry {
  translations: Map<string, StaTranslation>;
  hosts: Set<ReactiveControllerHost & HTMLElement>;
  observer?: MutationObserver;
}

const KEY = Symbol.for('staple.translations');

function registry(): Registry {
  const g = globalThis as typeof globalThis & { [KEY]?: Registry };
  g[KEY] ??= { translations: new Map([['en', ENGLISH]]), hosts: new Set() };
  return g[KEY];
}

/** Re-renders every connected localized element (after a registration or a `<html lang>` change). */
function updateAll(): void {
  for (const host of registry().hosts) host.requestUpdate();
}

/**
 * Adds or extends translations. A translation for a code already registered merges its terms over
 * the existing ones. Every Staple element on the page updates.
 */
export function registerTranslation(...translations: StaTranslation[]): void {
  const { translations: map } = registry();
  for (const t of translations) {
    const code = t.$code.toLowerCase();
    map.set(code, { ...map.get(code), ...t, $code: code });
  }
  updateAll();
}

/**
 * The language an element uses: its own or an ancestor's `lang` (across shadow roots), else its
 * document's `<html lang>`. Checks node types rather than `instanceof`, so an element from another
 * realm (an iframe's document) reads its own document's language.
 */
export function languageOf(el: Element): string {
  for (let node: Node | null = el; node;) {
    if (node.nodeType === Node.ELEMENT_NODE && (node as Element).hasAttribute('lang')) {
      const lang = (node as Element).getAttribute('lang')!.trim();
      if (lang) return lang.toLowerCase();
    }
    node =
      node.parentNode ??
      (node.nodeType === Node.DOCUMENT_FRAGMENT_NODE && 'host' in node
        ? (node as ShadowRoot).host
        : null);
  }
  const root = (el.ownerDocument ?? document).documentElement;
  return (root.lang || 'en').toLowerCase();
}

/** A term for a language: the exact code, then the language without its region, then English. */
export function lookup<K extends keyof StaTranslationTerms>(
  lang: string,
  key: K,
): StaTranslationTerms[K] {
  const { translations } = registry();
  const exact = translations.get(lang)?.[key];
  if (exact !== undefined) return exact as StaTranslationTerms[K];
  const base = translations.get(lang.split('-')[0])?.[key];
  if (base !== undefined) return base as StaTranslationTerms[K];
  return (translations.get('en')?.[key] ?? ENGLISH[key]) as StaTranslationTerms[K];
}

/** The code of the translation that supplies a term for a language (as `lookup()` finds it). */
function sourceOf(lang: string, key: keyof StaTranslationTerms): string {
  const { translations } = registry();
  if (translations.get(lang)?.[key] !== undefined) return lang;
  const base = lang.split('-')[0];
  if (translations.get(base)?.[key] !== undefined) return base;
  return 'en';
}

/** Scripts written right to left (Unicode script codes). */
const RTL_SCRIPTS = new Set([
  'Adlm',
  'Arab',
  'Hebr',
  'Mand',
  'Nkoo',
  'Rohg',
  'Samr',
  'Syrc',
  'Thaa',
]);

/**
 * A language's writing direction, from its likely script (`Intl.Locale#maximize()`, which all
 * three engines have; `getTextInfo()` is missing in Firefox). Unknown tags are left to right.
 */
export function directionOf(lang: string): 'ltr' | 'rtl' {
  try {
    const script = new Intl.Locale(lang).maximize().script;
    return script && RTL_SCRIPTS.has(script) ? 'rtl' : 'ltr';
  } catch {
    return 'ltr';
  }
}

type TermArgs<K extends keyof StaTranslationTerms> = StaTranslationTerms[K] extends (
  ...args: infer A
) => string
  ? A
  : [];

/**
 * Gives a component its terms in its language (decision E). It registers the host while
 * connected, so registrations and `<html lang>` changes re-render it.
 */
export class LocalizeController implements ReactiveController {
  constructor(private readonly host: ReactiveControllerHost & HTMLElement) {
    host.addController(this);
  }

  hostConnected(): void {
    const r = registry();
    r.hosts.add(this.host);
    if (!r.observer) {
      r.observer = new MutationObserver(updateAll);
      r.observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  }

  hostDisconnected(): void {
    registry().hosts.delete(this.host);
  }

  /** The language the host uses now. */
  get lang(): string {
    return languageOf(this.host);
  }

  /** A term's text in the host's language; functions are called with `args`. */
  term<K extends keyof StaTranslationTerms>(key: K, ...args: TermArgs<K>): string {
    const value = lookup(this.lang, key) as string | ((...a: unknown[]) => string);
    return typeof value === 'function' ? value(...args) : value;
  }

  /**
   * The writing direction of the language a term comes from: the built-in English is left to
   * right even on a right-to-left page. For text made of digits and symbols, whose order the
   * page's direction would otherwise decide ("99+" drawn "+99"; Badge).
   */
  termDirection(key: keyof StaTranslationTerms): 'ltr' | 'rtl' {
    return directionOf(sourceOf(this.lang, key));
  }
}
