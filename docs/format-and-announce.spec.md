# Format module and announcer specification

**Status:** Stage 8 (documentation) done 2026-12-13; Stage 9 next. Stage 2 approved 2026-12-13; Stage 2b not needed (nothing is drawn)
**Approval:** Kelsey Jackson, 2026-12-13, in chat: "Approve as drafted" (decisions A–N; reviewer questions 1–4 each the recommended option).
**Backlog:** CLAUDE.md section 9, row 50; `docs/robustness-backlog.plan.md` F1 and F2.

Two modules, not elements: `gesso-ui/format` (locale-aware formatting) and `gesso-ui/announce`
(page-level screen reader announcements). They share a row because the rows after them need both
(Error Summary needs the announcer; Format Number, Format Date, Relative Time, Calendar, and Time
Picker need the formatter). Each has its own sections below.

## Assumptions

- WCAG 2.2 AA; the last 2 versions of Chrome, Edge, Firefox, and Safari (macOS and iOS).
- Measured 2026-12-13 in Playwright's builds: Chromium 158, Firefox 159, WebKit 27.2 (a feature
  probe, below). Safari itself is checked in Stage 9.
- Screen reader behavior isn't measured here: nothing in this file says what a screen reader
  speaks. That is Stage 9 (CLAUDE.md section 3.7).
- Neither module renders a component, so the role, keyboard, and focus sections are short: they
  record what the modules must not do as much as what they do.

---

# Part 1: `gesso-ui/format`

## Purpose

One cached, locale-aware way to turn numbers, dates, relative times, durations, and lists into
text, in the language of the element the text belongs to. Gesso's own components use it, and so
can pages.

**Use cases**

- A component's numbers in its language: Pagination's page numbers, Badge's count, File Upload's
  file sizes and limits (today each builds its own `Intl` formatter; see Native baseline).
- The components after this row: Format Number (currency, percent, units), Format Date and
  Relative Time (dates and "3 minutes ago"), Calendar's month and weekday names, Time Picker's
  times, and Spinbutton's formatted entry.
- A page formatting a value the same way Gesso does, in an element's language (a total beside a
  Format Number, a date in a table cell).

**Non-goals**

- Parsing formatted text back to a number or date (a separate problem, needed by formatted entry;
  decided in that amendment, A1).
- Its own locale data: everything comes from the browser's `Intl`, so the text matches the
  platform and costs no bundle size.
- Translating words: built-in text stays in the locale registry (`docs/localization.spec.md`).

## Pattern link

- APG pattern: none. Formatting produces text, not a widget. The accessibility requirements come
  from WCAG 3.1.2 (Language of Parts) and 1.3.1, below.
- Native API: ECMAScript `Intl` (ECMA-402): `NumberFormat`, `DateTimeFormat`,
  `RelativeTimeFormat`, `ListFormat`, `DurationFormat`, `PluralRules`, `DisplayNames`.

### What the native API already does (measured 2026-12-13)

| Feature                                                  | Chromium 158                   | Firefox 159  | WebKit 27.2  |
| -------------------------------------------------------- | ------------------------------ | ------------ | ------------ |
| `NumberFormat`, units (`megabyte`)                       | yes ("2.4 MB")                 | yes          | yes          |
| `NumberFormat`, compact notation                         | yes ("12K")                    | yes          | yes          |
| `RelativeTimeFormat`, `numeric: 'auto'`                  | yes ("yesterday")              | yes          | yes          |
| `DurationFormat`                                         | yes ("1 hour, 5 minutes")      | yes          | yes          |
| `ListFormat`, `PluralRules`, `Segmenter`, `DisplayNames` | yes                            | yes          | yes          |
| An invalid locale tag                                    | throws `RangeError`            | `RangeError` | `RangeError` |
| French currency, 1234.5 EUR                              | "1 234,50 €" (no-break spaces) | same         | same         |
| 2000 calls, new formatter each time                      | 15.0 ms                        | 17.0 ms      | 24.0 ms      |
| 2000 calls, one cached formatter                         | 0.3 ms                         | 1.0 ms       | 0.0 ms       |

### The gap this fills over calling `Intl` directly

1. **Which language.** `Intl` takes a locale tag; it doesn't know which element the text is for.
   Gesso's rule is the element's own `lang`, then the nearest ancestor's across shadow roots, then
   `<html lang>` (`languageOf()`, `src/internal/localize.ts:220`). Calling `Intl` with
   `undefined` uses the browser's language instead, which can differ from the page's, so the
   number would be formatted in one language and read aloud in another.
2. **Bad tags.** An author's `lang="en_US"` or `lang="xx-!!"` makes every `Intl` constructor
   throw (measured), and the component's render fails. Pagination and Badge each catch this and
   retry with no locale (`pagination.ts:218`, `badge.ts:186`); File Upload doesn't
   (`file-upload.ts:133`, from code).
3. **Cost.** A new formatter per call was 15 to 50 times slower than a cached one in the probe.
   Tables, calendars, and relative times format hundreds of values per render.
4. **Duplication.** Four `new Intl.NumberFormat` call sites already exist in three components
   (Pagination, Badge, File Upload), with three different fallbacks (from code).

### Where engines differ (verify)

- Locale data comes from each engine's ICU or CLDR version, so the same call can give different
  text across engines and versions (spacing characters, abbreviations, compact forms). Tests must
  compare with `Intl` in the same engine, never with a hard-coded string, except for English
  baselines checked in all three engines. **verify** per formatter in Stage 7.
- Default numbering system for Arabic (`ar`): Western or Arabic-Indic digits, by engine and
  region. **verify**.

## Deviations

None from a pattern (there is none). Differences from calling `Intl` directly, each to be decided
in Stage 2:

| Difference                                    | Reason                                                      |
| --------------------------------------------- | ----------------------------------------------------------- |
| The locale comes from an element, not a tag   | Gap 1: the text matches the language it is read in          |
| A bad locale falls back instead of throwing   | Gap 2: a typo in `lang` must not break a component's render |
| Formatters are cached by language and options | Gap 3                                                       |

## Roles, states, and properties

None. The module returns strings; the element that shows them carries any semantics.

Accessibility requirements on the text itself:

| Requirement                                                                   | Why                                                                                                                                                      |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Format in the language of the element the text sits in                        | WCAG 3.1.2: a screen reader reads the text with that element's language; a French-formatted "1 234,50 €" read as English is garbled                      |
| Currency, percent, and units come from `Intl`, never string concatenation     | The text is what is read; `Intl` puts symbols where the language expects them and words where it spells them out                                         |
| Abbreviated units and compact numbers ("2.4 MB", "12K") get a full-form check | A screen reader may read "MB" letter by letter or "12K" as "12 K"; whether a component offers the long form is a Stage 2 decision; **verify** in Stage 9 |
| Numeric-only dates ("3/4/26") are avoided where the text stands alone         | Day-month order differs by language and is ambiguous when read aloud (1.3.1)                                                                             |
| No text direction is assumed                                                  | Formatted text can hold neutral characters ("+", "−", "%") that take the surrounding direction (the Badge row of CLAUDE.md section 5)                    |

## Keyboard

None. Not an interactive element.

## Focus rules

None. The module never touches focus.

## Flagged risks

| Source        | Difficulty                                                                                                                                      | Mitigation (proposed)                                                                                                                  | Status  |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| All           | A module function is called once; it can't re-run when `<html lang>` or a registration changes, as `LocalizeController` re-renders its host     | Components keep calling it from `render()` (the controller already re-renders them); docs tell pages to re-format on a language change | Stage 2 |
| All (testing) | Engines format differently (above), so a string written into a test passes in one engine only                                                   | Tests compare with `Intl` in the same engine; English baselines only where all three agree                                             | Stage 7 |
| Badge         | Neutral characters in formatted text take the page's direction ("+99" drawn "99+")                                                              | Keep the formatter direction-neutral; components keep `LocalizeController.termDirection()` for their own text                          | Carried |
| Textarea      | A count drawn with `/` reordered by the bidi algorithm in right-to-left                                                                         | Same: components own how a formatted value sits in its sentence                                                                        | Carried |
| New           | The cache key must not depend on the order an author writes options in (`{ style, currency }` and `{ currency, style }` are the same formatter) | Key on the language plus the options' entries in sorted order                                                                          | Stage 2 |
| New           | An unbounded cache grows on a page that formats with many option sets (time zones, units)                                                       | A size limit, oldest entry dropped first                                                                                               | Stage 2 |
| New           | Invalid options (`style: 'currency'` with no `currency`) throw `RangeError` (ECMA-402); falling back would hide the author's mistake            | Decide in Stage 2: throw (the bug is the author's) or warn once and fall back                                                          | Open    |
| New           | Dates format in the reader's time zone unless one is given, so a server-rendered date and the client's can disagree                             | `timeZone` passes through; docs say which zone a date is in; Format Date's own spec handles display                                    | Stage 2 |
| New           | A `lang` with Unicode extensions (`ar-u-nu-latn`, `en-u-ca-buddhist`) changes digits or calendar                                                | Pass the tag through unchanged; `languageOf()` lowercases it, which `Intl` accepts (**verify**)                                        | Stage 7 |

## What it adds to the package

- A new public entry, `gesso-ui/format`, beside `gesso-ui/localize` (`package.json` `exports`,
  the CDN build, `check:package`, and the framework typings).
- Pagination, Badge, and File Upload move onto it with no change in output (G6 of the robustness
  plan); tests compare their text before and after.

---

# Part 2: `gesso-ui/announce`

## Purpose

A page-level way to have a screen reader speak a message without moving focus: "Saved", "Page 3
of 12 loaded", "5 results", "Signed out". Authors have no Gesso way to do this today; each
component that announces owns a hidden live region in its own shadow root.

**Use cases**

- A single-page app's route change ("Settings page").
- A save, upload, or sync finishing with no visible change near the focus.
- A results count after filtering, a cart count after adding an item.
- Gesso components later (Error Summary at once; Copy Button, Textarea, Combobox, and Tag Group
  may move onto it, with no change in behavior).

**Non-goals**

- Visible notifications: that is Toast, whose messages are seen and heard.
- Messages that must stay on screen (errors beside a field): Alert or the field's `error`.
- Queuing, history, or a log: an announcement is spoken once and gone.

## Pattern link

- Pattern: [Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) (the live-region behavior;
  APG has no pattern for an off-screen announcer). Its rules that apply: announce without moving
  focus; keep it for important, time-sensitive messages; never make it disappear on a timer
  before it can be read.
- Example read: [Alert example](https://www.w3.org/WAI/ARIA/apg/patterns/alert/examples/alert/)
  (a live region present at load, content inserted on demand).
- ARIA roles used: `status` (implicit `aria-live="polite"`, `aria-atomic="true"`) and `alert`
  (implicit `aria-live="assertive"`, `aria-atomic="true"`), ARIA 1.2.

### Native API: `ariaNotify()`

The platform now has its own announcer, `document.ariaNotify(message, { priority })` and
`element.ariaNotify()` (WAI-ARIA, ARIANotifyMixin). MDN (read 2026-12-13, page dated
2026-03-30) gives:

- `priority`: `'normal'` (after the current speech, like `polite`) or `'high'` (interrupts, like
  `assertive`).
- The voice's language: the element's `lang` or its nearest ancestor's for `element.ariaNotify()`;
  `<html lang>` for `document.ariaNotify()`.
- Unlike a live region, it needs no DOM change, and live-region announcements take priority over
  it.
- A `Permissions-Policy` (`aria-notify`) can block it, and then calls fail silently.
- MDN marks it "Baseline 2026, newly available".

Measured 2026-12-13: present (`typeof … === 'function'`) on `document` and `Element.prototype` in
Chromium 158 and Firefox 159, **absent in WebKit 27.2**. That contradicts MDN's Baseline badge:
Playwright's WebKit may lag Safari. **verify** in Safari (macOS and iOS) in Stage 9.

### The gap this fills

1. **One call in every engine.** Where `ariaNotify()` is missing (WebKit as measured), blocked by
   policy, or not yet supported by the user's screen reader (**verify**), a live region is the
   only route.
2. **Modal dialogs.** Content outside an open modal dialog is inert; Chromium removes it from the
   accessibility tree (CLAUDE.md section 5, Toast row, measured). A region at the end of `<body>`
   says nothing while a dialog is open. Toast solved this by moving its region into the topmost
   modal dialog (`src/internal/modal-layer.ts`); the announcer needs the same.
3. **Repeats.** The same text set twice into a live region may be read once; Copy Button's rule
   is to clear the region, then set the text a frame later (`copy-button.ts:320`, from code).
4. **A region that exists before its content.** A live region inserted with its text already in
   it generally isn't read (Alert row, CLAUDE.md section 5). Created on first use, the region must
   be in the document a frame before its first message.
5. **Duplication.** Ten components render a `role="status"` region of their own (Pagination, Copy
   Button, Combobox, Command Palette, Textarea, Table, File Upload, Spinbutton, Tag Group, Toast;
   from code). Authors can't reach any of them.

## Deviations

| Deviation (draft)                                                 | Reason                                                                                                       |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| The region is visually hidden, unlike APG's visible alert         | It carries messages that have their own visible result, or none; visible messages are Toast and Alert        |
| The region empties itself after a message has had time to be read | So the same message can be announced again and stale text isn't found by browsing; length decided in Stage 2 |

## Roles, states, and properties

| Item                  | Value(s)              | Set on                                                 | Driven by                              | Requirement                           |
| --------------------- | --------------------- | ------------------------------------------------------ | -------------------------------------- | ------------------------------------- |
| Polite region         | `role="status"`       | A visually hidden element the module creates           | `politeness: 'polite'` (default)       | ARIA live region; APG Alert           |
| Assertive region      | `role="alert"`        | A second element, so a polite message never interrupts | `politeness: 'assertive'`              | APG Alert: assertive only when urgent |
| Message language      | `lang` on the region  | The region                                             | The page's language, or a per-call one | WCAG 3.1.2                            |
| `ariaNotify` priority | `'normal'` / `'high'` | `document` or an element                               | The same politeness, where it is used  | WAI-ARIA ARIANotifyMixin              |

Whether the module uses `ariaNotify()` where it exists, a live region everywhere, or both is the
first Stage 2 decision (open question 1).

## Keyboard

None. APG's Alert pattern has no keyboard interaction, and an announcement must never take or
need focus.

## Focus rules

- Focusable element: none. The region is never focusable and never receives focus.
- An announcement never moves focus (APG Alert).
- Moving the region into a modal dialog (gap 2) must not move or drop focus: Toast's region
  measured that a move without `moveBefore()` (WebKit) disconnects what's inside it (CLAUDE.md
  section 5, Toast row). The announcer's region holds no focusable content, so only the move's
  re-announcement risk applies.

## Flagged risks

| Source             | Difficulty                                                                                                                                                        | Mitigation (proposed)                                                                                                                                                    | Status  |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| All (testing)      | No test can hear an announcement; CDP reads a region's role and text in Chromium only, and `ariaNotify()` leaves nothing in the DOM to assert                     | DOM-level tests (region exists before the message, text cleared then set, region inside the top modal); a spy on `ariaNotify`; announcements confirmed in Stage 9        | Carried |
| Alert              | A region inserted with its content already in it isn't announced; regions present at page load aren't announced                                                   | Create the region empty on first use and set the text two frames later (`live-reveal.ts`); a page may call an `ensure` step early (Stage 2)                              | Carried |
| Copy Button        | The same message twice may be read once; a live region in a shadow root may not be read by every screen reader (unverified)                                       | Clear, then set a frame later; the region lives in the light DOM of the document or of the top modal dialog, not in a shadow root                                        | Carried |
| Toast              | Content outside a modal dialog is inert (Chromium drops it from the tree); a move without `moveBefore()` (WebKit) re-inserts the region, which can re-announce it | Follow the topmost modal through `modal-layer.ts`, as Toast does; empty the region before a move; `moveBefore()` where it exists                                         | Carried |
| Toast              | Gesso dialogs take a joining region through a slot named `toasts` (`dialog-base.ts:384`)                                                                          | Reuse the slot for the announcer's region, or rename it to a general name (package-internal, so not breaking); Stage 2                                                   | Open    |
| Combobox, Textarea | Announcing on every keystroke is noise; those components wait a second after typing stops                                                                         | The module speaks what it's given, when it's given; debouncing stays with the caller, and the docs say so                                                                | Stage 2 |
| Link               | Styles written into light DOM must survive a strict Content Security Policy and the page's own CSS                                                                | Hide the region through `element.style` (allowed under a CSP that blocks `style` attributes, as Link's hints) or an adopted stylesheet; never a `style` attribute string | Stage 2 |
| New                | `ariaNotify()` is in Chromium and Firefox, not WebKit (measured), while MDN calls it Baseline; screen reader support for it is unknown                            | Open question 1; whatever is chosen, every engine announces                                                                                                              | Open    |
| New                | A live region and `ariaNotify()` used together would speak twice; live regions take priority over `ariaNotify()` (MDN)                                            | One route per call, never both                                                                                                                                           | Stage 2 |
| New                | Third-party modals often set `aria-hidden="true"` on the other children of `<body>`, which would silence a region placed there                                    | Document it; `ariaNotify()` isn't affected (**verify**); a page can call `announce()` with a target element (Stage 2)                                                    | Open    |
| New                | Two messages in quick succession: a live region usually reads only the last; `ariaNotify()` may queue or drop (MDN: not guaranteed)                               | Decide in Stage 2: last message wins (replace) or join into one; docs advise one message per event                                                                       | Open    |
| New                | Iframes and multiple documents: a region per document                                                                                                             | Keyed by `ownerDocument`; created lazily                                                                                                                                 | Stage 2 |
| New                | Gesso components' own regions plus the page's announcements can talk over each other (a Toast and an `announce()` call together)                                  | Docs: don't announce what a Toast, Alert, or component already says                                                                                                      | Docs    |

---

## Stage 1 open questions (answered in Part 3)

1. **`ariaNotify()` or a live region.** Recommendation: a live region in every engine for now,
   with `ariaNotify()` behind a check that Stage 9 has confirmed it in NVDA, VoiceOver (macOS and
   iOS), and TalkBack; then switch where it exists. Alternative: `ariaNotify()` where present and
   a region elsewhere, from the start.
2. **Invalid format options.** Recommendation: throw, as `Intl` does: the mistake is in the
   author's code and a fallback would hide it. Alternative: warn once and return the value
   formatted with defaults.
3. **One formatter per kind, or one function.** Recommendation: one function per kind
   (`formatNumber`, `formatDate`, `formatRelativeTime`, `formatList`, `formatDuration`), each
   taking `(value, options, element)`, mirroring the `Intl` constructors, so authors who know
   `Intl` know the options. Alternative: a single `format(value, { type, … })`.
4. **The element argument.** Recommendation: optional; without it, `<html lang>`. Alternative:
   required, so the language is always explicit.
5. **The modal slot name.** Recommendation: rename the dialog base's internal `toasts` slot to a
   general name both regions use (package-internal, no public change). Alternative: a second slot.
6. **Two quick messages.** Recommendation: the newer replaces the older if the older hasn't been
   set yet; otherwise each is set in turn a frame apart. Alternative: always replace.

---

# Part 3: Stage 2, the API

Drafted and approved 2026-12-13. Each decision answers a Stage 1 open question or risk; letters
are stable IDs for later amendments.

## Decisions

| ID  | Decision                                                                                                                                                                                                                                                           | Answers            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ |
| A   | One function per kind (`formatNumber`, `formatBytes`, `formatDate`, `formatRelativeTime`, `formatDuration`, `formatList`), each `(value, options?, lang?)`, with the options of the matching `Intl` constructor. Authors who know `Intl` already know the options  | Stage 1 question 3 |
| B   | The language argument is optional and takes an element (its `lang`, an ancestor's across shadow roots, else `<html lang>`, as the locale registry decides) or a language tag. Without it, `<html lang>`                                                            | Question 4; gap 1  |
| C   | A language `Intl` rejects falls back, in order: the tag without its region and extensions, then `<html lang>`, then the browser's default. It warns once per bad tag. A component's render never fails on an author's `lang` typo                                  | Gap 2              |
| D   | Invalid options throw `RangeError`, as `Intl` does (a missing `currency`, an unknown unit). The mistake is in the author's code, and a fallback would print a wrong value quietly                                                                                  | Question 2         |
| E   | Formatters are cached by kind, resolved language, and options in sorted key order; at most 100, the least recently used dropped first                                                                                                                              | Gap 3; two risks   |
| F   | `formatBytes` uses decimal units (1 kB = 1,000 bytes) and long names below 1 kB ("512 bytes"), as File Upload does today, so File Upload's text doesn't change. `unitDisplay` and `maximumFractionDigits` pass through                                             | Duplication        |
| G   | `formatRelativeTime` takes a value and a unit, as `Intl.RelativeTimeFormat` does. Choosing the unit from two dates belongs to Relative Time (#54), which will add it here if a second component needs it                                                           | Scope              |
| H   | The announcer uses a live region in every engine. `ariaNotify()` isn't used until Stage 9 confirms it in NVDA, VoiceOver (macOS and iOS), and TalkBack; switching then changes no API                                                                              | Question 1         |
| I   | `announce()` always clears the region, then sets the text two frames later (Alert's reveal, Copy Button's repeat rule), so a repeated message is read again                                                                                                        | Gap 3              |
| J   | A call made before the previous message was set replaces it (last wins). Once set, a message stays until the next call or until `clearAfter` passes (default 7,000 ms, so stale text isn't found later by browsing). Callers join simultaneous messages themselves | Question 6         |
| K   | The regions live in the light DOM: at the end of `<body>`, or in the topmost modal dialog while one is open (Toast's rule, `modal-layer.ts`). They are emptied before every move, and moved with `moveBefore()` where it exists                                    | Gap 2; Toast row   |
| L   | The dialog base's package-internal `toasts` slot is renamed `layer` and takes both regions. Package-internal, so not a breaking change                                                                                                                             | Question 5         |
| M   | Each region's `lang` is set on every call: the call's `lang` option, else the page's language, so a message is spoken in the language it is written in                                                                                                             | WCAG 3.1.2         |
| N   | The regions are hidden with `element.style` (Link's rule), so they work under a Content Security Policy that blocks `style` attributes and can't be undone by page CSS                                                                                             | Link row           |

## Semantics placement decision

- **Format:** none. The functions return strings; the element showing them owns any semantics.
- **Announce:** branch A's spirit with no host: two plain light-DOM elements the module creates
  and owns, `<div role="status">` and `<div role="alert">`, inside one container
  `<div data-gs-announcer>`. Not a custom element: nothing to register, and nothing a page
  could style or misuse.
- Why light DOM and not a shadow root: a live region in a shadow root may not be read by every
  screen reader (Copy Button row, unverified), and a region at the top of the document's own tree
  is the case every screen reader supports.
- Accessible name: none needed (`status` and `alert` take no name).
- Cross-tree relationships: none. No IDREFs.

## API: `gesso-ui/format`

Also exported from `gesso-ui`. Every function is synchronous, returns a string, and fires
nothing. `GsLanguage` is `Element | string`.

| Function             | Signature                                                                                                         | Returns  | Description                                                                                        |
| -------------------- | ----------------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------- |
| `formatNumber`       | `(value: number \| bigint, options?: Intl.NumberFormatOptions, lang?: GsLanguage)`                                | `string` | Numbers, currency, percent, units, compact notation                                                |
| `formatBytes`        | `(bytes: number, options?: GsBytesFormatOptions, lang?: GsLanguage)`                                              | `string` | A size in decimal units: "512 bytes", "2.4 MB" (decision F)                                        |
| `formatDate`         | `(value: Date \| number \| string, options?: Intl.DateTimeFormatOptions, lang?: GsLanguage)`                      | `string` | A date, a time, or both; a string is read by `new Date()`, and an invalid date throws `RangeError` |
| `formatRelativeTime` | `(value: number, unit: Intl.RelativeTimeFormatUnit, options?: Intl.RelativeTimeFormatOptions, lang?: GsLanguage)` | `string` | "in 3 days", "yesterday" (with `numeric: 'auto'`)                                                  |
| `formatDuration`     | `(duration: GsDuration, options?: GsDurationFormatOptions, lang?: GsLanguage)`                                    | `string` | "1 hour, 5 minutes"                                                                                |
| `formatList`         | `(items: Iterable<string>, options?: Intl.ListFormatOptions, lang?: GsLanguage)`                                  | `string` | "red, green, and blue"                                                                             |

Types, exported:

```ts
export type GsLanguage = Element | string;

export interface GsBytesFormatOptions {
  /** How the unit is written above 1 kB. Default 'short' ("2.4 MB"); 'long' gives "2.4 megabytes". */
  unitDisplay?: 'short' | 'long' | 'narrow';
  /** Default 1 (0 below 1 kB, where the value is whole bytes). */
  maximumFractionDigits?: number;
}

/** The fields `Intl.DurationFormat` accepts; at least one is required. */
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

/** `Intl.DurationFormat` options, declared here while the TypeScript lib target is ES2022. */
export interface GsDurationFormatOptions {
  style?: 'long' | 'short' | 'narrow' | 'digital';
  // …each unit's display option, as in ECMA-402
}
```

## API: `gesso-ui/announce`

Also exported from `gesso-ui`.

| Function             | Signature                                        | Returns         | Description                                                                                                         |
| -------------------- | ------------------------------------------------ | --------------- | ------------------------------------------------------------------------------------------------------------------- |
| `announce`           | `(message: string, options?: GsAnnounceOptions)` | `Promise<void>` | Clears the region, then sets `message` two frames later; resolves once it is set (or when a later call replaces it) |
| `clearAnnouncements` | `()`                                             | `void`          | Empties both regions and cancels a message not yet set (a page leaving a view whose message no longer applies)      |

```ts
export interface GsAnnounceOptions {
  /** 'polite' (default, role="status") waits for speech to finish; 'assertive' (role="alert") interrupts: failures only. */
  politeness?: 'polite' | 'assertive';
  /** The message's language, an element or a tag (as `GsLanguage`). Default: the page's language. */
  lang?: GsLanguage;
  /** Milliseconds the message stays in the region once set. Default 7000; 0 keeps it until the next call. */
  clearAfter?: number;
}
```

`politeness` takes ARIA's `aria-live` words, which Toast's `assertive` attribute already uses. An
empty or whitespace-only message only clears.

## Events, slots, parts, tokens, and built-in text

None, for both modules. They render nothing a page styles, show no built-in text (the announcer
speaks only what it's given), and fire no events.

## Lifecycle

- **Format:** stateless apart from the cache (decision E). Formatting is done when called; a
  component that formats in `render()` re-formats when `LocalizeController` re-renders it after a
  `<html lang>` change. Pages re-format themselves (documented).
- **Announce:** nothing exists until the first `announce()`. The first call creates the
  container in the calling element's document (`document` by default), then sets the message two
  frames later, so the region is in the tree before its content changes (Alert row). The module
  listens to `onModalLayerChange()` only while a container exists. The container stays for the
  page's life: regions removed and re-added would risk missed messages.
- A page that removes the container (`document.body.innerHTML = …` in an app shell) gets a new
  one on the next call: each call checks `isConnected`.

## Browser support and progressive enhancement

- `Intl` features used: measured in all three engines (Stage 1 table). `Intl.DurationFormat`
  types aren't in TypeScript's ES2022 lib: the module declares the parts it uses (Stage 3).
- `moveBefore()`: Chromium and Firefox; WebKit falls back to re-inserting the emptied region
  (Toast row).
- Without JavaScript: neither module does anything; formatted text a page needs without scripts
  must be written into the markup.
- CDN: `dist/cdn/format.js` and `dist/cdn/announce.js`, beside `localize.js`, for autoloader pages.

## Considered and left out

| Feature                                            | Why not                                                                                                                         |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| A single `format(value, { type })`                 | Hides which `Intl` options apply; one function per kind types each option set exactly (decision A)                              |
| `formatDateRange`                                  | No component needs it yet; Calendar or Date Picker can add it                                                                   |
| Binary units in `formatBytes` (KiB)                | File Upload's text uses decimal units; a `base` option can be added later without a break                                       |
| Parsing formatted text                             | Formatted entry (A1) needs it and decides its own approach                                                                      |
| A queue of announcements                           | Live regions read the last change; a queue would be read inconsistently (MDN, `ariaNotify`). Callers join messages (decision J) |
| `ariaNotify()` now                                 | Not in WebKit (measured); screen reader support unknown (decision H)                                                            |
| A visible announcement option                      | Toast is the visible notification; Alert is the visible message                                                                 |
| A custom element (`<gs-announcer>`)                | Nothing for a page to configure in markup; a function works the same in every framework                                         |
| Moving the ten components' own regions onto it now | No behavior change to gain in this row; each may move later with its own tests (robustness plan)                                |

## Open questions for the reviewer

1. **Decision H (live region now, `ariaNotify()` later).** Recommendation: approve. Alternative:
   `ariaNotify()` where present from the start, accepting unverified screen reader support.
2. **Decision D (invalid options throw).** Recommendation: approve. Alternative: warn once and
   format with defaults.
3. **Decision J's `clearAfter` default of 7,000 ms.** Recommendation: approve; long enough for a
   sentence at slow speech rates, short enough that stale text isn't found later. Alternative:
   0 (keep until the next message).
4. **Root exports.** Recommendation: export both modules from `gesso-ui` as well as their own
   entries, as `registerTranslation` is. Alternative: their own entries only, so a page importing
   the root for types doesn't see them.

## Spec readiness: 8/10

Every API row is decided with a reason and the Stage 1 risks each have an owner; what remains
open (`ariaNotify()` in Safari and in screen readers) can only be settled in Stage 9 and changes no
API.

## Build results

**Stage 3 (scaffold), 2026-12-13.**

- Files: `src/internal/format.ts` and `src/internal/announce.ts` hold the code; `src/format.ts` and
  `src/announce.ts` are the public entries, also re-exported from `src/index.ts`. Package exports
  `./format` and `./announce`; CDN files `dist/cdn/format.js` and `dist/cdn/announce.js`.
- `gesso-ui/format`: every function formats through `Intl` in the resolved language (decision B).
  The fallback for a rejected language (C) and the cache (E) are Stage 4.
- `gesso-ui/announce`: the API and types only; `announce()` resolves at once and
  `clearAnnouncements()` does nothing until Stage 4 adds the regions.
- Decision L applied: the dialog base's slot is `layer` (`dialog-base.ts`, `modal-layer.ts`, the
  toast region, Toast's test, CLAUDE.md section 5's Toast and Command Palette rows; the Dialog,
  Drawer, and Command Palette specs note the rename).
- Checks: smoke tests in `src/internal/format.test.ts` and `src/internal/announce.test.ts`;
  `typecheck`, `lint`, `check:cdn`, `check:types`, and `check:package` pass (the package check
  imports and type-checks both entries); the full suite passed in Chromium, Firefox, and WebKit.

**Stage 4 (semantics), 2026-12-13.**

- Format: the language fallback (decision C: the tag's first subtag, then `<html lang>`, then the
  browser's default, one warning per bad tag) and the cache (decision E: kind, language, and
  options in sorted key order, `undefined` values ignored; 100 at most, least recently used
  dropped) are built. A constructor that throws caches nothing.
- Decision D, corrected by measurement: invalid options throw what `Intl` throws, which is
  `TypeError` for a missing `currency` and `RangeError` for an unknown unit (all three engines).
  The decision's intent is unchanged: nothing is caught. An invalid date throws `RangeError` when
  formatted, after its (valid) formatter is cached.
- Announce: the container, its `role="status"` and `role="alert"` regions, the two-frame reveal,
  last-wins replacement, `clearAfter`, `lang` on every call, `element.style` hiding, re-creation
  after a page removes the container, and following the topmost modal through the `layer` slot
  or as a native dialog's child (emptied before each move) are built (decisions I–N).
- Chromium's tree, read through CDP (measured 2026-12-13 against the CDN build): both regions are
  exposed, not ignored, `live=polite` / `live=assertive`, `atomic=true`, with their text, at the
  end of `<body>` and inside an open Gesso dialog. A `role="status"` left outside the open modal
  isn't in the tree at all, which is why the container moves. Firefox's and WebKit's trees, and
  the announcements themselves, are Stage 9 checks.
- Tests: `src/internal/format.test.ts` and `src/internal/announce.test.ts` (32 tests: each kind
  against `Intl` in the same engine, the fallback and warning, errors, the cache and its order,
  the regions' DOM, reveal timing, replacement, clearing, language, both kinds of modal, and axe
  in the body and in a dialog), passing in Chromium, Firefox, and WebKit; the full suite passes.

**Stage 5 (keyboard and focus), 2026-12-13.**

- Keyboard: none for either module (APG Alert has no keyboard interaction), so there are no key
  tests. Format reads only `lang` and never touches focus.
- Focus, one test per rule in `src/internal/announce.test.ts` ("focus (Stage 5)"), passing in
  Chromium, Firefox, and WebKit:
  - The container and both regions take no focus from `focus()`, have no `tabindex`, and hold
    text only; Tab from the element just before the container doesn't stop inside it.
  - `announce()`, polite or assertive, leaves focus where it is.
  - Opening a Gesso dialog moves the container in and leaves focus where the dialog put it, an
    announcement there leaves focus on the focused control, and closing it moves the container
    back while the dialog returns focus to its invoker.
  - Joining a native modal `<dialog>` leaves focus on the control inside it.
- Nothing needed changing. Moves use `moveBefore()` where it exists; WebKit's re-insert only
  matters for focus inside what moves, and the container never holds focusable content.

**Stage 6 (styling), 2026-12-13.**

- Nothing is drawn: no parts, tokens, variants, or motion, so reduced motion has nothing to
  change. The `1px` box is the visually hidden technique the `gs-visually-hidden` utility and
  Link's hints use; no token applies to it.
- Found: a page rule such as `[role='status'] { display: none }` or `div:empty { display: none }`
  hid the regions in all three engines, which would silence every announcement. Fixed: the
  container and both regions also get `display: block` and `visibility: visible` through
  `element.style` (decision N's rule, extended), which beat author rules without `!important`.
- Tests ("styling (Stage 6)", Chromium, Firefox, and WebKit): page CSS can't hide or show the
  regions; a long message in both regions adds no scrolling at 320px wide (the reflow equivalent
  of 200% zoom) in left-to-right and right-to-left; it doesn't change an open dialog's size or
  scrolling; the container stays a clipped 1px box in forced colors.

**Stage 7 (tests), 2026-12-13.**

- Every API item, decision, and Part 2 role row maps to at least one test in
  `src/internal/format.test.ts` or `src/internal/announce.test.ts` (51 tests), passing in
  Chromium, Firefox, and WebKit on macOS and, twice, in CI's Linux image (`npm run ci:local`).
  There are no keyboard rows (Stage 5) and no states or variants beyond the two regions, which axe
  checks in the body and in a modal dialog.

  | Item                                              | Tests                                                                                                                                                   |
  | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Entries and root exports                          | "is exported from its entry and from the package root" (both files)                                                                                     |
  | A: each kind, against `Intl` in the same engine   | "each kind": numbers (and `bigint`), dates from three inputs, relative times, durations, lists, any iterable; results are strings and inputs unchanged  |
  | B: language from an element, a tag, or the page   | "language": element, ancestor across a shadow root, the page; a `<html lang>` change applies on the next call; an iframe element reads its own document |
  | C: fallback for a rejected tag                    | "language": first subtag with one warning per tag, then the page, then the browser's default; never throws                                              |
  | D: invalid options throw                          | "errors": `TypeError` / `RangeError` as `Intl` throws, for every kind; nothing cached                                                                   |
  | E: cache                                          | "cache": key order, `undefined` values, 100 at most, least recently used dropped, faster than new formatters                                            |
  | F: `formatBytes`                                  | "formatBytes": decimal units, long whole bytes below 1 kB, `unitDisplay` (short, long, narrow), `maximumFractionDigits`, negatives, element language    |
  | G: relative time takes a value and a unit         | "each kind"                                                                                                                                             |
  | H: live regions, no `ariaNotify()`                | "defaults and platform": a spy on `ariaNotify` (installed where the engine lacks it) is never called                                                    |
  | I: clear, then set two frames later               | "regions", "messages": empty region first, text after two frames, a repeat cleared and set again                                                        |
  | J: last wins; `clearAfter`                        | "messages": replacement with both promises resolved, `clearAfter`, `0`, an older timer; "defaults and platform": the 7,000 ms default                   |
  | K: end of `<body>` or the topmost modal           | "modal dialogs" and "focus (Stage 5)": Gesso dialog through the layer slot, native dialog, emptied before moves                                         |
  | M: the region's `lang`                            | "language (decision M)"; the iframe test                                                                                                                |
  | N: hidden through `element.style`                 | "regions", "styling (Stage 6)"                                                                                                                          |
  | Polite and assertive regions (Part 2 roles)       | "polite goes to role=status, assertive to role=alert"; no extra ARIA; axe                                                                               |
  | `clearAnnouncements()`                            | "messages"                                                                                                                                              |
  | Lifecycle: nothing before the first call; re-made | "creates nothing until the first call", "makes a new container when the page removed it"                                                                |

- Found and fixed: an element from an iframe failed `instanceof Element` in the page's realm.
  `announce()` then wrote into the page's regions instead of the iframe's, and the language came
  from the page. Fixed with node-type checks and the element's own document in `languageOf()`
  (`src/internal/localize.ts`, shared by every component's built-in text; the full suite passes),
  `resolveLanguage()`, and `announce()`. An iframe's announcer stays at the end of its `<body>`:
  only the page's own document follows a modal dialog.
- The full suite's only failure was Command Palette's keep-query test in Firefox, a known flake
  unrelated to this row (logged for its own fix).

**Stage 8 (documentation), 2026-12-13.**

- Where the docs live: two hand-written site pages, as module-level API is documented in
  "Translating Gesso" (`site/src/content/docs/localization.mdx`), not a `<name>.docs.md`. A
  component page's sync expects an element and a manifest entry, which neither module has.
  - `site/src/content/docs/formatting.mdx`, "Formatting numbers and dates": what the module adds
    over `Intl`; use from a bundler and from the CDN files; every function with examples, and
    `formatBytes`'s options; which language is used; errors; accessibility notes and do / don't.
  - `site/src/content/docs/announcements.mdx`, "Screen reader announcements": when to use it and
    when a component already announces; how it works (repeat, last wins, the 7-second clear, modal
    dialogs); `announce()` options, `clearAnnouncements()`, formatted messages; accessibility
    notes and do / don't.
  - Both are in the sidebar after "Translating Gesso", which now links to the formatting page.
- JSDoc: every public function has `@returns`, `@throws` where `Intl` throws, and an `@example`;
  contributor notes (decision letters, the spec's path) were taken out of the public entries and
  types, which editors show. The manifest lists only the entries' exports, so it is unchanged.
- Checks: `docs:build` builds both pages, and their links resolve; neither scrolls sideways.
  Every example on both pages was run against `dist/cdn/format.js` and `dist/cdn/announce.js` in
  Chromium and gave the results the pages show.

## Screen reader results

(Stage 9.)

## Cross-browser results

(Stage 9.)
