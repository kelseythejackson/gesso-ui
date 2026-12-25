/**
 * Locale-aware formatting in an element's language: numbers, sizes, dates, relative times,
 * durations, and lists. Also exported from `staple-ui`.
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
  StaLanguage,
  StaBytesFormatOptions,
  StaDuration,
  StaDurationFormatOptions,
} from './internal/format.js';
