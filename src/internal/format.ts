/**
 * Locale-aware formatting (docs/format-and-announce.spec.md, Part 1 and decisions A–G): one
 * function per `Intl` formatter, each taking the matching `Intl` options and the language to
 * format in. Public through `gesso-ui/format`; Gesso's components import it from here.
 *
 * Stage 3 scaffold: each function formats through `Intl` in the resolved language. The fallback
 * for a language `Intl` rejects (decision C) and the formatter cache (decision E) come next.
 */
import { languageOf } from './localize.js';

/** The language to format in: an element (its `lang`, an ancestor's, else `<html lang>`) or a tag. */
export type GsLanguage = Element | string;

/** Options for `formatBytes()` (decision F). */
export interface GsBytesFormatOptions {
  /** How the unit is written from 1 kB up. Default `'short'` ("2.4 MB"); `'long'` gives "2.4 megabytes". */
  unitDisplay?: 'short' | 'long' | 'narrow';
  /** Most digits after the decimal point from 1 kB up. Default 1. Below 1 kB the value is whole bytes. */
  maximumFractionDigits?: number;
}

/** A duration for `formatDuration()`: the fields `Intl.DurationFormat` accepts, at least one set. */
export interface GsDuration {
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

type GsDurationUnitDisplay = 'long' | 'short' | 'narrow';
type GsDurationDisplay = 'always' | 'auto';

/**
 * `Intl.DurationFormat` options (ECMA-402), declared here because TypeScript's ES2022 library,
 * which Gesso targets, doesn't include them.
 */
export interface GsDurationFormatOptions {
  localeMatcher?: 'lookup' | 'best fit';
  numberingSystem?: string;
  style?: 'long' | 'short' | 'narrow' | 'digital';
  years?: GsDurationUnitDisplay;
  yearsDisplay?: GsDurationDisplay;
  months?: GsDurationUnitDisplay;
  monthsDisplay?: GsDurationDisplay;
  weeks?: GsDurationUnitDisplay;
  weeksDisplay?: GsDurationDisplay;
  days?: GsDurationUnitDisplay;
  daysDisplay?: GsDurationDisplay;
  hours?: GsDurationUnitDisplay | 'numeric' | '2-digit';
  hoursDisplay?: GsDurationDisplay;
  minutes?: GsDurationUnitDisplay | 'numeric' | '2-digit';
  minutesDisplay?: GsDurationDisplay;
  seconds?: GsDurationUnitDisplay | 'numeric' | '2-digit';
  secondsDisplay?: GsDurationDisplay;
  milliseconds?: GsDurationUnitDisplay | 'numeric';
  millisecondsDisplay?: GsDurationDisplay;
  microseconds?: GsDurationUnitDisplay | 'numeric';
  microsecondsDisplay?: GsDurationDisplay;
  nanoseconds?: GsDurationUnitDisplay | 'numeric';
  nanosecondsDisplay?: GsDurationDisplay;
  fractionalDigits?: number;
}

/** The parts of `Intl.DurationFormat` used here. */
interface DurationFormatConstructor {
  new (
    locale?: string,
    options?: GsDurationFormatOptions,
  ): { format(duration: GsDuration): string };
}

/** The language tag to format in (decision B). */
export function resolveLanguage(lang?: GsLanguage): string {
  if (typeof lang === 'string') return lang;
  return languageOf(lang ?? document.documentElement);
}

/**
 * A number in a language: plain, currency, percent, a unit, or compact ("12K").
 *
 * @param value - The number.
 * @param options - `Intl.NumberFormat` options.
 * @param lang - An element whose language to use, or a language tag. Default: the page's language.
 */
export function formatNumber(
  value: number | bigint,
  options?: Intl.NumberFormatOptions,
  lang?: GsLanguage,
): string {
  return new Intl.NumberFormat(resolveLanguage(lang), options).format(value);
}

/** Decimal units, as File Upload uses (1 kB = 1,000 bytes; decision F). */
const BYTE_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte', 'petabyte'] as const;

/**
 * A size in bytes, in decimal units: "512 bytes", "2.4 MB".
 *
 * @param bytes - The size in bytes.
 * @param options - How the unit is written, and the most fraction digits.
 * @param lang - An element whose language to use, or a language tag. Default: the page's language.
 */
export function formatBytes(
  bytes: number,
  options: GsBytesFormatOptions = {},
  lang?: GsLanguage,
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
 * A date, a time, or both. A string is read by `new Date()`; an invalid date throws `RangeError`.
 *
 * @param value - A `Date`, a timestamp in milliseconds, or a date string.
 * @param options - `Intl.DateTimeFormat` options.
 * @param lang - An element whose language to use, or a language tag. Default: the page's language.
 */
export function formatDate(
  value: Date | number | string,
  options?: Intl.DateTimeFormatOptions,
  lang?: GsLanguage,
): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(resolveLanguage(lang), options).format(date);
}

/**
 * A time relative to now: "in 3 days", or "yesterday" with `numeric: 'auto'`.
 *
 * @param value - How many units; negative is in the past.
 * @param unit - The unit (`'day'`, `'hour'`, …).
 * @param options - `Intl.RelativeTimeFormat` options.
 * @param lang - An element whose language to use, or a language tag. Default: the page's language.
 */
export function formatRelativeTime(
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
  options?: Intl.RelativeTimeFormatOptions,
  lang?: GsLanguage,
): string {
  return new Intl.RelativeTimeFormat(resolveLanguage(lang), options).format(value, unit);
}

/**
 * A duration: "1 hour, 5 minutes".
 *
 * @param duration - The duration's fields (at least one).
 * @param options - `Intl.DurationFormat` options.
 * @param lang - An element whose language to use, or a language tag. Default: the page's language.
 */
export function formatDuration(
  duration: GsDuration,
  options?: GsDurationFormatOptions,
  lang?: GsLanguage,
): string {
  const DurationFormat = (Intl as unknown as { DurationFormat: DurationFormatConstructor })
    .DurationFormat;
  return new DurationFormat(resolveLanguage(lang), options).format(duration);
}

/**
 * A list joined for a language: "red, green, and blue".
 *
 * @param items - The items, already as text.
 * @param options - `Intl.ListFormat` options.
 * @param lang - An element whose language to use, or a language tag. Default: the page's language.
 */
export function formatList(
  items: Iterable<string>,
  options?: Intl.ListFormatOptions,
  lang?: GsLanguage,
): string {
  return new Intl.ListFormat(resolveLanguage(lang), options).format(items);
}
