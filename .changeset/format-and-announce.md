---
'gesso-ui': minor
---

Add two modules, also exported from `gesso-ui`:

- `gesso-ui/format` (and `dist/cdn/format.js`): `formatNumber`, `formatBytes`, `formatDate`,
  `formatRelativeTime`, `formatDuration`, and `formatList`. Each takes the matching `Intl`
  options and formats in an element's language (its `lang`, an ancestor's across shadow roots, or
  `<html lang>`) or a language tag. A tag `Intl` can't read falls back to its language, then the
  page's, then the browser's, with one console warning, instead of throwing; invalid options still
  throw. Formatters are cached. Types: `GsLanguage`, `GsBytesFormatOptions`, `GsDuration`, and
  `GsDurationFormatOptions`.
- `gesso-ui/announce` (and `dist/cdn/announce.js`): `announce(message, options?)` has screen
  readers speak a message without moving focus, through a polite `role="status"` or assertive
  `role="alert"` region at the end of the page, or inside the open modal dialog. A repeated
  message is read again, a newer call replaces one not yet read, and a message is cleared after
  7 seconds (`clearAfter`). `lang` sets the message's language. `clearAnnouncements()` empties
  both regions. Type: `GsAnnounceOptions`.
