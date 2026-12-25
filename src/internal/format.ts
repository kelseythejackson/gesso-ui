/**
 * Locale-aware formatting (docs/format-and-announce.spec.md, Part 1 and decisions A–G): one
 * function per `Intl` formatter, each taking the matching `Intl` options and the language to
 * format in. Public through `staple-ui/format`; Staple's components import it from here.
 *
 * A language `Intl` rejects falls back and warns once (decision C); invalid options throw, as
 * `Intl` does (decision D). Formatters are cached, at most 100, least recently used dropped first
 * (decision E).
 */
import { languageOf } from './localize.js';

/** The language to format in: an element (its `lang`, an ancestor's, else `<html lang>`) or a tag. */
export type StaLanguage = Element | string;

/** Options for `formatBytes()`. */
export interface StaBytesFormatOptions {
  /** How the unit is written from 1 kB up. Default `'short'` ("2.4 MB"); `'long'` gives "2.4 megabytes". */
  unitDisplay?: 'short' | 'long' | 'narrow';
  /** Most digits after the decimal point from 1 kB up. Default 1. Below 1 kB the value is whole bytes. */
  maximumFractionDigits?: number;
}

/** A duration for `formatDuration()`: the fields `Intl.DurationFormat` accepts, at least one set. */
export interface StaDuration {
  years?: number;
  months?: number;
  weeks?: number;
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
  milliseconds?: number;
  microseconds?: number;
  nanoseconds?: number;
}

type StaDurationUnitDisplay = 'long' | 'short' | 'narrow';
type StaDurationDisplay = 'always' | 'auto';

/**
 * `Intl.DurationFormat` options, as ECMA-402 defines them (TypeScript's ES2022 library doesn't
 * declare them yet).
 */
export interface StaDurationFormatOptions {
  localeMatcher?: 'lookup' | 'best fit';
  numberingSystem?: string;
  style?: 'long' | 'short' | 'narrow' | 'digital';
  years?: StaDurationUnitDisplay;
  yearsDisplay?: StaDurationDisplay;
  months?: StaDurationUnitDisplay;
  monthsDisplay?: StaDurationDisplay;
  weeks?: StaDurationUnitDisplay;
  weeksDisplay?: StaDurationDisplay;
  days?: StaDurationUnitDisplay;
  daysDisplay?: StaDurationDisplay;
  hours?: StaDurationUnitDisplay | 'numeric' | '2-digit';
  hoursDisplay?: StaDurationDisplay;
  minutes?: StaDurationUnitDisplay | 'numeric' | '2-digit';
  minutesDisplay?: StaDurationDisplay;
  seconds?: StaDurationUnitDisplay | 'numeric' | '2-digit';
  secondsDisplay?: StaDurationDisplay;
  milliseconds?: StaDurationUnitDisplay | 'numeric';
  millisecondsDisplay?: StaDurationDisplay;
  microseconds?: StaDurationUnitDisplay | 'numeric';
  microsecondsDisplay?: StaDurationDisplay;
  nanoseconds?: StaDurationUnitDisplay | 'numeric';
  nanosecondsDisplay?: StaDurationDisplay;
  fractionalDigits?: number;
}

/** The parts of `Intl.DurationFormat` used here. */
interface DurationFormatConstructor {
  new (
    locale?: string,
    options?: StaDurationFormatOptions,
  ): { format(duration: StaDuration): string };
}

/** Whether `Intl` accepts a language tag. */
function isValidTag(tag: string): boolean {
  try {
    Intl.getCanonicalLocales(tag);
    return true;
  } catch {
    return false;
  }
}

/** Tags already warned about, so each bad tag warns once per page. */
const warned = new Set<string>();

/**
 * The language tag to format in (decision B). A tag `Intl` rejects falls back to the tag's first
 * subtag, then `<html lang>`, then the browser's default (`undefined`), and warns once (decision C),
 * so an author's `lang` typo never stops a component rendering.
 */
export function resolveLanguage(lang?: StaLanguage): string | undefined {
  const tag = typeof lang === 'string' ? lang.trim() : languageOf(lang ?? document.documentElement);
  if (tag && isValidTag(tag)) return tag;
  const base = tag.split(/[^a-z0-9]/i)[0];
  // The element's own document (an iframe's), else this page's.
  const root = (typeof lang === 'object' ? lang.ownerDocument : document).documentElement;
  const page = (root.getAttribute('lang') ?? '').trim();
  const fallback = [base, page].find((candidate) => candidate && isValidTag(candidate));
  if (!warned.has(tag)) {
    warned.add(tag);
    console.warn(
      `Staple: "${tag}" isn't a language tag Intl accepts; formatting in ` +
        `${fallback ? `"${fallback}"` : "the browser's default language"} instead.`,
    );
  }
  return fallback;
}

/** Most formatters kept (decision E). */
const CACHE_LIMIT = 100;
/** Formatters by kind, language, and options; a `Map` keeps insertion order, oldest first. */
const cache = new Map<string, unknown>();

/** Options as a key: own keys in sorted order, so `{ a, b }` and `{ b, a }` share a formatter. */
function optionsKey(options: object | undefined): string {
  if (!options) return '';
  const entries = Object.entries(options)
    .filter(([, value]) => value !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return JSON.stringify(entries);
}

/**
 * A cached formatter: the one made for the same kind, language, and options, or a new one. A
 * constructor that throws (invalid options, decision D) caches nothing.
 */
function cached<T>(
  kind: string,
  lang: string | undefined,
  options: object | undefined,
  make: () => T,
): T {
  const key = `${kind}|${lang ?? ''}|${optionsKey(options)}`;
  if (cache.has(key)) {
    const formatter = cache.get(key) as T;
    // Most recently used goes last.
    cache.delete(key);
    cache.set(key, formatter);
    return formatter;
  }
  const formatter = make();
  cache.set(key, formatter);
  if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value!);
  return formatter;
}

/** @internal For tests: how many formatters are cached, and a way to empty the cache and warnings. */
export const formatCache = {
  get size(): number {
    return cache.size;
  },
  /** The cache keys, least recently used first. */
  keys(): string[] {
    return [...cache.keys()];
  },
  limit: CACHE_LIMIT,
  reset(): void {
    cache.clear();
    warned.clear();
  },
};

/**
 * A number in a language: plain, currency, percent, a unit, or compact ("12K").
 *
 * @param value - The number.
 * @param options - `Intl.NumberFormat` options.
 * @param lang - An element whose language to use, or a language tag. Default: the page's language.
 * @returns The formatted text.
 * @throws {TypeError | RangeError} When the options are invalid, as `Intl.NumberFormat` throws
 * (`style: 'currency'` without a `currency`, an unknown `unit`).
 * @example
 * formatNumber(12.5, { style: 'currency', currency: 'EUR' }, 'de'); // "12,50 €"
 * formatNumber(1234.5, undefined, document.querySelector('#price')); // in that element's language
 */
export function formatNumber(
  value: number | bigint,
  options?: Intl.NumberFormatOptions,
  lang?: StaLanguage,
): string {
  const tag = resolveLanguage(lang);
  return cached('number', tag, options, () => new Intl.NumberFormat(tag, options)).format(value);
}

/** Decimal units, as File Upload uses (1 kB = 1,000 bytes; decision F). */
const BYTE_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte', 'petabyte'] as const;

/**
 * A size in bytes, in decimal units: "512 bytes", "2.4 MB".
 *
 * @param bytes - The size in bytes.
 * @param options - How the unit is written, and the most fraction digits.
 * @param lang - An element whose language to use, or a language tag. Default: the page's language.
 * @returns The formatted text. Below 1 kB it is whole bytes with the unit written out.
 * @example
 * formatBytes(512); // "512 bytes"
 * formatBytes(2_400_000); // "2.4 MB"
 */
export function formatBytes(
  bytes: number,
  options: StaBytesFormatOptions = {},
  lang?: StaLanguage,
): string {
  let unit = 0;
  let value = bytes;
  while (Math.abs(value) >= 1000 && unit < BYTE_UNITS.length - 1) {
    value /= 1000;
    unit += 1;
  }
  return formatNumber(
    value,
    {
      style: 'unit',
      unit: BYTE_UNITS[unit],
      unitDisplay: unit === 0 ? 'long' : (options.unitDisplay ?? 'short'),
      maximumFractionDigits: unit === 0 ? 0 : (options.maximumFractionDigits ?? 1),
    },
    lang,
  );
}

/**
 * A date, a time, or both. A string is read by `new Date()`.
 *
 * @param value - A `Date`, a timestamp in milliseconds, or a date string.
 * @param options - `Intl.DateTimeFormat` options.
 * @param lang - An element whose language to use, or a language tag. Default: the page's language.
 * @returns The formatted text.
 * @throws {RangeError} When the date is invalid or the options are (an unknown `timeZone`).
 * @example
 * formatDate(new Date(2026, 11, 13), { dateStyle: 'long' }, 'fr'); // "13 décembre 2026"
 */
export function formatDate(
  value: Date | number | string,
  options?: Intl.DateTimeFormatOptions,
  lang?: StaLanguage,
): string {
  const date = value instanceof Date ? value : new Date(value);
  const tag = resolveLanguage(lang);
  return cached('date', tag, options, () => new Intl.DateTimeFormat(tag, options)).format(date);
}

/**
 * A time relative to now: "in 3 days", or "yesterday" with `numeric: 'auto'`.
 *
 * @param value - How many units; negative is in the past.
 * @param unit - The unit (`'day'`, `'hour'`, …).
 * @param options - `Intl.RelativeTimeFormat` options.
 * @param lang - An element whose language to use, or a language tag. Default: the page's language.
 * @returns The formatted text.
 * @throws {RangeError} When the unit or options are invalid.
 * @example
 * formatRelativeTime(-1, 'day', { numeric: 'auto' }); // "yesterday"
 */
export function formatRelativeTime(
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
  options?: Intl.RelativeTimeFormatOptions,
  lang?: StaLanguage,
): string {
  const tag = resolveLanguage(lang);
  return cached('relative', tag, options, () => new Intl.RelativeTimeFormat(tag, options)).format(
    value,
    unit,
  );
}

/**
 * A duration: "1 hour, 5 minutes".
 *
 * @param duration - The duration's fields (at least one).
 * @param options - `Intl.DurationFormat` options.
 * @param lang - An element whose language to use, or a language tag. Default: the page's language.
 * @returns The formatted text.
 * @throws {RangeError} When the duration or options are invalid.
 * @example
 * formatDuration({ hours: 1, minutes: 5 }, { style: 'long' }); // "1 hour, 5 minutes"
 */
export function formatDuration(
  duration: StaDuration,
  options?: StaDurationFormatOptions,
  lang?: StaLanguage,
): string {
  const DurationFormat = (Intl as unknown as { DurationFormat: DurationFormatConstructor })
    .DurationFormat;
  const tag = resolveLanguage(lang);
  return cached('duration', tag, options, () => new DurationFormat(tag, options)).format(duration);
}

/**
 * A list joined for a language: "red, green, and blue".
 *
 * @param items - The items, already as text.
 * @param options - `Intl.ListFormat` options.
 * @param lang - An element whose language to use, or a language tag. Default: the page's language.
 * @returns The formatted text.
 * @throws {RangeError} When the options are invalid.
 * @example
 * formatList(['red', 'green', 'blue']); // "red, green, and blue"
 */
export function formatList(
  items: Iterable<string>,
  options?: Intl.ListFormatOptions,
  lang?: StaLanguage,
): string {
  const tag = resolveLanguage(lang);
  return cached('list', tag, options, () => new Intl.ListFormat(tag, options)).format(items);
}
