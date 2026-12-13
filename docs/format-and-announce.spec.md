# Format module and announcer specification

**Status:** Stage 1 done 2026-12-13; Stage 2 (API) next
**Approval:** <reviewer, date> <!-- required before Stage 3 -->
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

## Open questions for Stage 2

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

## Stage 1 readiness: 8/10

Native baseline, risks, and requirements are measured or cited; the API is open by design, and two
platform questions (`ariaNotify()` in Safari, and in screen readers) can only be settled in Stage 9.

## Screen reader results

(Stage 9.)

## Cross-browser results

(Stage 9.)
