/**
 * Locale-aware formatting in an element's language (docs/format-and-announce.spec.md): numbers,
 * sizes, dates, relative times, durations, and lists. Also exported from `gesso-ui`.
 */
export {
  formatNumber,
  formatBytes,
  formatDate,
  formatRelativeTime,
  formatDuration,
  formatList,
} from './internal/format.js';
export type {
  GsLanguage,
  GsBytesFormatOptions,
  GsDuration,
  GsDurationFormatOptions,
} from './internal/format.js';
