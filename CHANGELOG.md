# staple-ui

## 0.5.1

### Patch Changes

- 56a1af0: `<sta-card>` itself now has the card's corners (`--sta-card-radius`), so a CSS border, outline, or
  shadow set on it follows them instead of drawing a square around the card. To recolor the card's own
  edge, use `--sta-card-border-color` and `--sta-card-border-width`.

## 0.5.0

### Minor Changes

- 441f79a: Every component has a new built-in look, in light and dark: neutral grays on white with a blue
  accent, in place of warm paper with a magenta one. No token, part, or attribute was renamed or
  removed, but the values changed, so pages that don't set their own colors will look different.

  - Color: `--sta-color-action-*`, `--sta-color-selected-*`, `--sta-color-link`, and
    `--sta-focus-ring-color` are blue; visited links are purple; surfaces, text, borders, and the
    status tones are neutral. Every pair meets WCAG 2.2 AA.
  - Corners are smaller: `--sta-radius-box` and `--sta-radius-tab` are 4px, `--sta-radius-control` 6px,
    `--sta-radius-popup` and `--sta-radius-panel` 8px. `<sta-accordion>` now takes its corners from
    `--sta-radius-panel` instead of `--sta-radius-box`, so it matches `<sta-card>` and `<sta-alert>`.
  - `--sta-shadow-control` (the selected `<sta-tab>`) is a soft shadow instead of a hard edge, and the
    `<sta-switch>` thumb (`--sta-size-switch-thumb`) is 16px instead of 18px.
  - Adds `--sta-color-purple-300` and `--sta-color-purple-600`. The `--sta-color-magenta-*` scale is
    still there but no longer used. To keep the old light accent:

    ```css
    :root {
      --sta-color-action-bg: var(--sta-color-magenta-600);
      --sta-color-action-bg-hover: var(--sta-color-magenta-700);
      --sta-color-action-bg-pressed: var(--sta-color-magenta-800);
      --sta-color-selected-bg: var(--sta-color-magenta-100);
      --sta-color-selected-fg: var(--sta-color-magenta-800);
      --sta-color-link: var(--sta-color-magenta-600);
      --sta-color-link-visited: var(--sta-color-magenta-800);
      --sta-focus-ring-color: var(--sta-color-magenta-600);
    }
    ```

- a4ea5d5: **Breaking:** Renamed the library from Gesso to Staple. The package is now `staple-ui`, and every
  `gs` prefix is now `sta`. Behavior, attributes, parts, and default values are unchanged.

  - Package: replace `gesso-ui` with `staple-ui` in `package.json` and in every import
    (`staple-ui/button`, `staple-ui/tokens.css`, `staple-ui/utilities/layout.css`). The CDN bundle is
    `dist/cdn/staple.js`.
  - Elements and events: `gs-*` is now `sta-*`. Classes, types, and constants: `Gs*` is now `Sta*`,
    and `GS_*` is now `STA_*`.
  - CSS: `--gs-*` custom properties are now `--sta-*`, and `gs-*` utility classes are now `sta-*`.
  - Attributes on your own markup: `data-gs-theme` is now `data-sta-theme`, and `data-gs-link-hint` is
    now `data-sta-link-hint`.

## 0.4.0

### Minor Changes

- 38051bc: Add `<gs-steps>` and `<gs-step>`: show where people are in a process of several steps, such as a
  checkout or a sign-up. Each step shows a numbered marker and a label, and its status (complete,
  incomplete, or error, set with `status` or derived from `current`) is read as a word with its
  name, never color alone. Completed steps are links (with `href`) or, with `selectable`, buttons
  that change `current` and fire `gs-before-select` and `gs-select`; `nonlinear` lets any step be
  chosen, and `disabled` none. The steps are an ordered list in a navigation landmark when a step
  can be chosen, with `aria-current="step"` on the current one; hints describe their step. Steps sit
  in a row or, with `orientation="vertical"`, a column; a row that doesn't fit becomes one line,
  "Step 2 of 4: Shipping" (`compact` always). `next()` and `previous()` move `current`, and button
  mode announces the new step unless `quiet`. Adds the locale terms `steps`, `stepComplete`,
  `stepIncomplete`, `stepError`, and `stepOf`, the global tokens `--gs-size-steps` and
  `--gs-size-steps-item`, and the `gesso-ui/steps` export.

## 0.3.0

### Minor Changes

- 7bf860b: Add `<gs-color-picker>`: chooses a color, with or without transparency (`alpha`), by dragging
  across a saturation and brightness square, with hue and opacity sliders, by typing in a text
  field that always shows the value, from swatches (`<gs-option>` children), or with an eyedropper
  where the browser has one (`eyedropper`). The controls open in a panel from a button in the field,
  or sit in place with `inline`. The value is written and submitted in `format` (`hex`, `rgb`,
  `hsl`, or `oklch`) and is never empty; typed text that isn't a color is invalid. Every part is a
  native control in the shadow root, named from `label`; the square is one Tab stop whose arrows
  move both axes. It takes part in forms (reset, restore, `error`, `readonly`), follows the open
  contract for its panel, and has the locale terms `chooseColor`, `colorSaturation`,
  `colorBrightness`, `colorHue`, `colorOpacity`, `colorSwatches`, `pickFromScreen`, and
  `colorInvalid`. Adds the `gesso-ui/color-picker` export.
- 7bf860b: Add the `eyedropper` built-in icon to `<gs-icon>` (`ICON_NAMES` now has 30 names), and the
  `--gs-size-color-area`, `--gs-size-color-area-block`, and `--gs-scale-size-240` tokens.

### Patch Changes

- 7bf860b: Tooltip, Popover, Select, Combobox, Menu Button, and Color Picker no longer make Chromium log that
  `position-visibility: anchors-visible` is deprecated: the popup uses `anchor-visible` wherever the
  browser supports it, and the old keyword only in Firefox.

## 0.2.0

### Minor Changes

- 2d9deef: Add `<gs-timeline>` and `<gs-timeline-item>`: dated events in order, read as an ordered list
  ("list, 4 items"). Each item has a marker on a line, an optional status word read before its
  content (`status`, or the `status` slot; `hide-status` keeps it for screen readers only), a tone
  (`variant`: `info`, `success`, `warning`, `danger`), content across the line (the `opposite` slot,
  usually a `<time>`), and an icon in its marker (the `marker` slot, never read). The timeline runs
  vertically with the line at the start, at the end, or down the middle with items on alternating
  sides (`layout`), or horizontally (`orientation`), and becomes one column below 30rem. A
  horizontal timeline that scrolls and holds nothing focusable is a Tab stop named by `label`, so it
  can be scrolled from the keyboard in every browser. Adds the `gesso-ui/timeline` export and the
  `--gs-size-timeline` and `--gs-scale-size-192` tokens.

## 0.1.0

### Minor Changes

- 553f70d: Add `icon-placement` (`end` | `start`) to `<gs-accordion>` and `<gs-disclosure>` (so also
  `<gs-accordion-item>`). **Accordion headers now draw their icon at the end by default**; set
  `icon-placement="start"` on the accordion to keep the icon before the title, as before (it suits
  sidebars and tree-style navigation). An item's own `icon-placement` wins over its accordion's. A
  standalone disclosure is unchanged: its icon stays at the start unless you set
  `icon-placement="end"`. Unknown values read as the default and log one warning per page. Exports
  the `GsIconPlacement` type.
- 8fd4441: Add `<gs-accordion>` and `<gs-accordion-item>`: sections that show and hide their content
  under header buttons, following the WAI-ARIA APG Accordion pattern. Each header is a native
  button alone inside a native heading (`heading-level`, default 3), so sections appear in the page
  outline. `exclusive` keeps one section open at a time, `regions` makes panels landmarks named by
  their headers, and items are disclosures with Disclosure's whole API, parts, and tokens. Adds the
  `gesso-ui/accordion` export.

  `<gs-disclosure>` gains `heading-level` (the button inside a native `h1`–`h6`), `region`, the
  `heading` part, and the `--gs-disclosure-button-inline-size` token. All are optional; existing
  disclosures are unchanged.

- 8fd4441: Add `<gs-alert-dialog>`, following the WAI-ARIA APG Alert Dialog pattern: a modal native
  `<dialog role="alertdialog">` whose message (the default slot) is its description. It shares
  `<gs-dialog>`'s behavior and `--gs-dialog-*` tokens, without light dismiss, and gives
  initial focus to the first footer control (put Cancel first). Adds the `gesso-ui/alert-dialog`
  export.

  Fix `<gs-dialog>` opened in the same task it was inserted: its footer controls couldn't take
  initial focus and it had no name until a later render; a footer `<gs-button>` that hadn't
  rendered yet couldn't take focus either.

- 8fd4441: Add `<gs-alert>`, following the WAI-ARIA APG Alert pattern: a live region (`role="alert"`,
  or `role="status"` with `polite`) set through `ElementInternals`, so screen readers announce its
  message without moving focus. An alert added after the page loads is announced (its content is
  revealed a frame after it connects); `announce()` repeats the current message. Variants `info`,
  `success`, `warning`, and `danger` set the color and a differently shaped icon; an optional
  `heading` slot titles it. Adds red, amber, and green global scales and the semantic
  `--gs-color-{info,success,warning,danger}-{bg,fg,border,icon}` tokens in every theme, the
  `--gs-alert-*` component tokens, and the `gesso-ui/alert` export.
- 3d7e671: Add `<gs-avatar>`: a small round or rounded-square picture of a person, a team, or an account.
  It shows the photo from `src` (and `srcset`) once loaded, the initials from `label` (or
  `initials`) while it loads or when there is none, and a person icon (the `icon` slot) when there
  are no initials. `label` names it the same way in every state; without one it is decorative.
  `shape` is `circle` (default) or `square`. A `<gs-badge>` in the `badge` slot shows a presence
  dot or a count. Re-dispatches the image's `load` and `error` on the host, as a native `<img>` does.
  Adds the `gesso-ui/avatar` export.
- 3d7e671: Add `<gs-badge>`: a small label for a count or a short status, such as "3" on an inbox button
  or "Beta" beside a heading. Its text becomes part of what it sits in; `label` reads instead of what
  is shown ("125 unread"). `variant` sets the tone (`info`, `success`, `warning`, `danger`, or
  neutral), `solid` the solid fill, and `dot` a small circle whose text is read but not shown.
  `count` and `max` (default 99) show a number capped as "99+" while the full count is read; a
  count of 0 hides the badge unless `show-zero`. `corner` places it on its container's corner, and
  `attention` (`pulse` or `bounce`) runs three times, then stays still. Slots: default, `start`, and `end`.
  Adds the `gesso-ui/badge` export.
- 8fd4441: Add `<gs-breadcrumb>` and `<gs-breadcrumb-item>`, following the WAI-ARIA APG Breadcrumb
  pattern with native elements: a `<nav>` landmark named "Breadcrumb" (`label` to translate it)
  around an ordered list, one list item per `<gs-breadcrumb-item>`. Each item renders a link to
  its `href`, or text without one; the item marked `current`, or else the last item, gets
  `aria-current="page"`. Separators are drawn chevrons, never read, and mirror in right-to-left
  text. Themed with `--gs-breadcrumb-*` tokens. Adds the `gesso-ui/breadcrumb` export.

  Fix `<gs-tabs>` and `<gs-accordion>` inserted as markup in one go: right after the
  insertion, Tabs' `selectedIndex` was -1, and Accordion hadn't applied `exclusive` or
  `heading-level` to its items.

- 8fd4441: Add `<gs-card>`: a plain content container that groups a heading, an optional image, a
  description, and actions. You write the heading and link with their native semantics; Card keeps
  the heading first in reading order, shows the image at the top, lines actions up at the bottom,
  and themes everything with `--gs-card-*` tokens and parts. There is no WAI-ARIA APG card
  pattern, so Card adds no keyboard behavior of its own. The optional `article` attribute gives the
  card the `article` role, named by its heading. A console warning, once per page, reports a card
  with no heading. Whole-card clicks are a documented CSS recipe on the heading link, not a
  feature. Adds the `gesso-ui/card` export.
- 3ad9d97: Add `<gs-carousel>` and `<gs-carousel-slide>`, following the WAI-ARIA APG Carousel
  pattern: a named `region` (or `group`) described as "carousel", slides described as "slide",
  previous and next buttons, an optional dot picker (`picker="tabs"`, one Tab stop with the Tabs
  keys), and optional automatic rotation (`autoplay`, `interval`) with a stop / start button first.
  Rotation stops when keyboard focus enters (until the button starts it again), pauses while the
  mouse is over the carousel or the page is hidden, and starts stopped under reduced motion. Only the
  shown slide is rendered; a newly shown slide is announced while the carousel isn't rotating.
  `gs-select` (`{ slide, index, cause }`) and `gs-toggle`; `next()`, `previous()`, `goTo()`,
  `play()`, `pause()`. Every word it adds is localizable. Themed with `--gs-carousel-*` tokens
  and Button's `--gs-button-*`. Adds the `gesso-ui/carousel` export.
- 4ded6da: Add no-build files in `dist/cdn/`, for plain HTML and npm CDNs such as jsDelivr and unpkg: every
  element bundled with Lit in one file (`gesso.js`, about 83 KB gzipped), one module per element
  with shared chunks, and `autoloader.js`, which imports each element's module the first time its tag
  appears in the document (including elements added later) and exports `ready` and
  `discover(root)`. The tokens and utility CSS are copied beside them. `package.json` gains
  `unpkg` and `jsdelivr` fields pointing at `dist/cdn/gesso.js`, `npm run build:cdn` builds the
  files, and `npm run check:cdn` checks them in Chromium, Firefox, and WebKit. No import map is
  needed any more.
- 14ad789: Add `<gs-checkbox>`: native `<input type="checkbox">` in shadow DOM following the WAI-ARIA
  APG Checkbox pattern. Checked, unchecked, and mixed (`indeterminate`) states; form-associated
  (`name`, `value`, `required`, `checked` attribute as the default state, reset and restore) with
  the native validation API; `change` event; `label` for checkboxes without visible text; parts
  and `--gs-checkbox-*` tokens. Adds the semantic token `--gs-control-size` and the
  `gesso-ui/checkbox` export.
- 3ad9d97: Add `<gs-combobox>`, following the WAI-ARIA APG Combobox pattern (editable, with a listbox): a
  text field whose list of `<gs-option>` suggestions (optionally in `<gs-option-group>`s)
  narrows as people type, matching the start of the text or of any word, ignoring case and accents.
  `completion` chooses `list` (the default), `both` (also completes inline, never while an IME
  composes), or `none` (unfiltered suggestions); `auto-select` highlights the first match. Focus
  stays in the field (`aria-activedescendant`); Down / Up open and move, wrapping; Enter chooses;
  Escape closes, then clears; an Open button serves pointer and touch; a polite status says how
  many suggestions there are once typing pauses. Form-associated through Input's text field
  (label, hint, error, `required`, implicit submission): the form gets the text, or a chosen
  option's `value`; `restrict` accepts only listed values. `filter` replaces the matching rule, and
  `filter = null` lets a page supply options from a server. Events: `input`, `change`,
  `gs-select` (`{ option }`), and the open contract's events. Themed with `--gs-combobox-*`
  tokens, which fall back to Input's. Adds the `gesso-ui/combobox` export.
- 3d7e671: Add `<gs-command-palette>`, `<gs-command-palette-item>`, and
  `<gs-command-palette-group>`: a searchable list of commands in a modal dialog, following the
  WAI-ARIA APG Combobox pattern inside the Dialog (Modal) pattern. It is built on the same native
  `<dialog>` as `<gs-dialog>`, so the page behind is inert and Escape closes it; the search field
  takes focus on open. Typing filters the items by their text and `keywords`, and Enter runs the
  active one, firing `gs-select`; `gs-search` reports each change of text, for results from
  a server, with `loading` while they arrive. Items take an icon (`start`), a `description`, and a
  shortcut hint (`end`, with `keyshortcuts`); each is named by all of its visible parts. Groups have
  a heading (`label`). Also `placeholder`, `query`, `keep-query`, `show-label`, and the `empty` and
  `footer` slots, with `show()`, `hide()`, and `toggle()`. Adds the `gesso-ui/command-palette` export.
- e339b1d: Add `<gs-comparison>`: two versions of a picture in one frame (`before` and `after` slots),
  with a divider people move to show more of one and less of the other. The divider is a native
  `<input type="range">` over the whole frame, following the WAI-ARIA APG Slider pattern: a press
  anywhere moves it there, it can be dragged, the arrows move it the way they point (in right-to-left
  text and when stacked), Home and End go to the edges, and Page Up / Page Down move 10. `position`
  (0–100, the share of the before version), `orientation` (`horizontal` or `vertical`),
  `before-label` / `after-label` captions (or slots, for markup), `label` for the divider's name,
  `valueFormatter` for the words screen readers hear, and a `handle` slot for the grip. `input` and
  `change` fire as on a native range. Adds the `comparisonDivider`, `comparisonBefore`,
  `comparisonAfter`, and `comparisonValue` terms to the locale registry. Themed with
  `--gs-comparison-*` tokens. Adds the `gesso-ui/comparison` export.
- 8fd4441: Add `<gs-copy-button>`: a button that copies text to the clipboard, shows a check or an alert
  icon for a moment, and announces "Copied" or "Couldn't copy" in a status live region. It follows
  the WAI-ARIA APG Button pattern with a native `<button>`, and its accessible name never changes.
  Copy from `value`, from the element whose ID is in `from`, or from `fromElement`. The messages
  are translatable (`copied-label`, `error-label`), icons can be replaced through slots, and it is
  themed with `--gs-copy-button-*` tokens and parts. Copying needs a secure context (HTTPS or
  localhost). Adds the `gesso-ui/copy-button` export. The docs site's code blocks and home page now
  use it for their copy controls.
- 8fd4441: Add `<gs-dialog>`, following the WAI-ARIA APG Dialog (Modal) pattern, built on the native
  `<dialog>` opened with `showModal()`: the page behind is inert, Escape closes it, and focus
  returns to the element that opened it. A `heading` slot names it (or `label`), a built-in close
  button can be renamed (`close-label`) or removed (`no-close-button`), `light-dismiss` lets a
  backdrop click close it, and a `<form method="dialog">` inside closes it with the submit button's
  value as `returnValue`. A body with nothing focusable becomes a Tab stop while it scrolls. User
  closes fire a cancelable `gs-before-close`, then `gs-close`; `requestClose(value)` closes
  it as the user would. Adds the `--gs-color-backdrop` and `--gs-size-dialog` tokens and
  the `gesso-ui/dialog` export.
- e339b1d: `<gs-disclosure>` (and so `<gs-accordion>`) now animates opening and closing: the content
  fades, and slides its height in browsers that can animate to `auto` (Chromium). New tokens
  `--gs-disclosure-motion-duration` (falls back to `--gs-motion-duration-medium`; `0s` turns
  it off) and `--gs-disclosure-motion-easing` (falls back to `--gs-motion-easing`). No motion
  under `prefers-reduced-motion: reduce` or in forced colors. Events, focus, and find-in-page are
  unchanged; `gs-open` / `gs-close` fire as the animation starts.
- 77452a2: Add `<gs-disclosure>`: shows and hides content with a native button, following the WAI-ARIA
  APG Disclosure pattern (`aria-expanded`, `aria-controls`). Closed content uses
  `hidden="until-found"`, so find-in-page can reveal it. Establishes Gesso's open contract for
  components with an open state: a reflected `open` property, `show()` / `hide()` / `toggle()`,
  cancelable `gs-before-open` / `gs-before-close` and `gs-open` / `gs-close`
  events for user actions only, and focus moving to the button when content closes with focus
  inside. `summary` and default slots, parts, and `--gs-disclosure-*` tokens. Adds the
  `gesso-ui/disclosure` export and the `GsOpenEventDetail` type.
- 3d7e671: Add `<gs-drawer>`: a modal panel that slides in from an edge of the screen, for navigation,
  filters, or details, following the WAI-ARIA APG Dialog (Modal) pattern. It wraps the native
  `<dialog>` exactly as `<gs-dialog>` does, with the same API (`open`, `label`, `light-dismiss`,
  the `heading`, default, and `footer` slots, `gs-before-close` and `gs-close`), and differs
  only in position, size, and motion. `placement` is `end` (default), `start`, `top`, or `bottom`;
  `start` and `end` follow the writing direction. The panel respects the screen's safe areas.
  Adds the `gesso-ui/drawer` export.
- 3ad9d97: Add `<gs-feed>`, following the WAI-ARIA APG Feed pattern. Each `<gs-card>` child becomes
  an article with its position (`aria-posinset`, `aria-setsize` from `total`, the loaded count once
  `complete`, or unknown), named by its heading and described by its body. Page Down and Page Up
  move between articles; Control + End and Control + Home leave the feed. A `gs-load` event asks
  for more when focus, Page Down, or the reader's scrolling nears the end (`load-threshold`); the
  `updateArticles(change)` method sets `aria-busy` while articles arrive and always clears it. Named
  with `labelledby` or `label`. Focus moves to a neighboring article when the focused one is removed.
  Card gains a package-internal hook the feed uses and a visible focus ring for article focus, themed
  with `--gs-card-focus-ring-color`, `-width`, and `-offset`. Adds the `gesso-ui/feed` export.
- 07c6c32: Hints, errors, and read-only on more form controls:

  - `<gs-select>`, `<gs-listbox>`, `<gs-checkbox>`, and `<gs-switch>` take a `hint` attribute and a
    `hint` slot (the slot wins, for markup) and an `error` attribute, as the text fields do. The
    hint and error describe the control, read hint first; a `<gs-tooltip>` on it is read after
    both. `error` shows at once and blocks the form while set; the browser's own message waits
    until the user has changed the control or a submit failed. New parts `hint`, `error`, and
    `error-icon`; new tokens `--gs-<name>-hint-fg`, `--gs-<name>-error-fg`, and
    `--gs-<name>-border-color-invalid`.
  - `<gs-slider>` and `<gs-multi-thumb-slider>` take `error`, with the `error` and `error-icon`
    parts and `--gs-<name>-error-fg`.
  - `<gs-checkbox>`, `<gs-switch>`, `<gs-radio-group>`, `<gs-select>`, and `<gs-listbox>` take
    `readonly` (reflected): the control stays focusable and in the Tab order and is submitted, the
    user can't change it, and it isn't validated. Disabled wins over read-only. New tokens
    `--gs-<name>-bg-readonly`, and `--gs-<name>-bg-checked-readonly` for Checkbox, Switch, and
    Radio Group.

  Fixes:

  - A required `<gs-checkbox>` is no longer exposed as invalid before the user has done anything.
  - A form reset now hides an error shown by `<gs-slider>` and `<gs-multi-thumb-slider>`.
  - A `<gs-tooltip>` on a `<gs-switch>` no longer replaces the switch's description; on a
    `<gs-radio-group>`, it now describes the group instead of an element with no role.

- 99d461a: Input takes a `variant` attribute: `outlined` (the default, unchanged), `filled` (a raised
  background with a bottom edge), or `underlined` (a bottom edge only). It changes appearance
  only; every state, the focus ring, and the error look the same in each, and the bottom edge keeps
  3:1 against the page. New tokens: `--gs-input-filled-bg`, `--gs-input-underline-width`,
  and the semantic `--gs-border-width-strong` (2px). New exported type: `GsFieldVariant`.

  An unknown `variant` on Input or Alert now logs one console warning per page, naming the
  accepted values; it still reads and looks like the default, as before. Input hosts now carry a
  reflected `variant="outlined"` attribute by default, as Alert's `variant="info"` already did.

  Editor data (`dist/vscode.html-custom-data.json`, `dist/web-types.json`) now lists the values of
  attributes typed with a named union, such as Alert's `variant` and Input's `type` and `variant`,
  instead of only the type's name.

- 3d7e671: Add `<gs-file-upload>`: a form field for choosing files, with a labeled "Choose files" button in
  a panel that also takes dropped files, and a list of the chosen files, each with its own remove
  button. It is form-associated, so the files are sent with the form as from a native
  `<input type="file">`; it uploads nothing itself. It adds what the native input can't: removing one
  file, adding more to a selection, dropping files, and checking `accept`, `max-file-size`, and
  `max-files` as files arrive, saying why a file wasn't added and firing `gs-reject`. Also
  `multiple`, `capture`, `required`, `name`, `label`, `hint`, and `error`, with `input`, `change`, and
  `cancel` as natively. Adds the `gesso-ui/file-upload` export.
- 03b9c4d: Add two modules, also exported from `gesso-ui`:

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

- 79d30d6: Add opt-in TypeScript types for using Gesso's elements in framework templates, and editor data.
  `import type {} from 'gesso-ui/react'` (React 19), `'gesso-ui/preact'`, `'gesso-ui/solid'` (Solid 2),
  `'gesso-ui/vue'`, or `'gesso-ui/svelte'` types every element's attributes and writable properties, and its events with
  their `detail` (`ongs-open`, `onGs-open`, `@gs-open`), so a wrong attribute value or a misspelled detail
  field is a type error. `dist/vscode.html-custom-data.json` and `dist/vscode.css-custom-data.json`
  give VS Code completion for elements, attributes, values, tokens, and parts, and `dist/web-types.json`
  (the new `web-types` field) does the same for JetBrains editors. Every `@fires` tag now says its
  event's type, so `custom-elements.json` types all 77 events. `npm run build:types` generates the
  files and `npm run check:types` checks them against each framework's own compiler.
- 3ad9d97: Input, Spinbutton, Slider, and Multi-Thumb Slider take a `hint` attribute: the hint as plain text,
  shown under the control and read as its description. The `hint` slot is still there for markup and
  wins when both are set: the attribute's text is the slot's fallback content, in the same element.
- 3d7e671: Add `<gs-icon>`: one small picture in the size and color of the text around it. `name` picks
  one of Gesso's built-in icons, `src` loads an SVG file, `library` draws from a set registered with
  `registerIconLibrary()`, and the default slot takes your own inline `<svg>`. It is decorative and
  hidden from screen readers unless `label` names it. Icons that point along the line (chevrons,
  arrows, "external") turn round in right-to-left; `mirror` does the same for any icon.
  Re-dispatches `load` and `error` for an icon loaded from `src` or a library. Exports
  `registerIconLibrary()`, `unregisterIconLibrary()`, `ICON_NAMES`, and the `gesso-ui/icon` entry.
- 5c28181: Initial release.

  - `<gs-button>`: native `<button>` in shadow DOM following the WAI-ARIA APG Button pattern.
    Form-associated (`type` submit/reset/button, `name`, `value`, `form`), toggle mode (`toggle`,
    `pressed`, `gs-toggle` event), `label` for icon-only buttons, `start`/`end` slots, parts,
    and `--gs-button-*` tokens. Default `type` is `"button"`.
  - Design tokens in `tokens.css` (global and semantic tiers, placeholder values).
  - Custom Elements Manifest (`custom-elements.json`).

- 8fd4441: Give the components a finished default look and make them easier to theme.

  - **Ink palette:** the default token values are now black, white, and true grays (contrast for
    every pair is in the `src/tokens/tokens.css` header). Token names are unchanged. The
    `--gs-color-blue-*` scale is kept but no longer used by any semantic token.
  - **Dark theme:** set `data-gs-theme="dark"`, `"light"`, or `"system"` on any element to
    choose the color roles for that subtree. Light stays the default.
  - **New semantic tokens:** `--gs-color-surface-hover`, `-surface-inverse`, `-text-inverse`,
    `-border-subtle`, `-selected-bg`, `-selected-fg`; `--gs-radius-box`, `-control`,
    `-popup`; `--gs-font-weight-normal`, `-strong`; `--gs-indicator-width`;
    `--gs-motion-duration-short`, `-medium`, and `--gs-motion-easing` (0s under
    `prefers-reduced-motion: reduce`).
  - **Motion that answers the user:** colors ease on hover and state changes, the switch thumb
    slides, and the checkbox checkmark draws in while you interact with it.
  - **Select:** the active option is a tinted background with a bar at its inline-start edge,
    instead of a solid fill. The list has its own corners, border, and padding. New tokens:
    `--gs-select-listbox-border-color`, `-listbox-radius`, `-listbox-padding`,
    `-option-indicator-color`, `-option-indicator-width`, `-option-radius`.
    `--gs-select-radius` now sets only the trigger's corners.
  - **Tooltip:** inverted colors (dark on a light page, light on a dark one).
  - **Button, Disclosure:** labels use `--gs-font-weight-strong` (new
    `--gs-button-font-weight`, `--gs-disclosure-font-weight`). Disclosure's hover uses
    `--gs-color-surface-hover`.
  - **Corners by role:** Button, Disclosure, and the Select trigger use `--gs-radius-control`
    (6px); Checkbox and Tooltip use `--gs-radius-box` (4px).

- 3ad9d97: Add `<gs-input>`, a single-line text field (`text`, `email`, `url`, `tel`, `password`,
  `search`) with a native `<input>` in its shadow root. The `label` slot or `label` attribute names
  it; the `hint` slot and the error message describe it. Errors appear once the user has left a
  changed field or tried to submit, and an `error` attribute shows your own message and blocks
  submission. Password fields have a show-password button (`no-reveal` to remove it); search
  fields have a clear button, and Escape clears them in every browser. Enter submits the form as
  a native field does. `start` and `end` slots hold adornments. Form-associated: submits, resets,
  restores, and validates like a native input. Themed with `--gs-input-*` tokens. Adds the
  `gesso-ui/input` export.
- b2f2315: `<gs-link>` uses a hint you write yourself: a last child of the `<a>` marked `data-gs-link-hint`
  replaces the hint Link would add, and Link leaves it as written. On server-rendered pages this
  keeps the markup the same before and after Link starts, so React hydrates it instead of replacing
  it. The new `gs-link-hint` utility class gives your hint Link's look, with a `<gs-icon>` inside.
- 4ded6da: Add `<gs-link>`, following the WAI-ARIA APG Link pattern with a native link. It wraps the
  author's own `<a href>`, which stays in the light DOM (in `document.links`, and a working link
  before or without JavaScript), and adds what a plain link lacks: a visible icon and hidden hint text
  inside the link for links that open a new tab (from `target`), go to another site (`external`), or
  download a file (`download`, with `file-info`), read as part of the link's name; and `current`,
  which sets `aria-current` on the link (`current="auto"` matches the page's address, re-checked on
  history changes and by `checkCurrent()`). Gesso writes only `aria-current` and the hint, and takes
  both back when they stop applying. Hint text is overridable with `new-tab-label`, `external-label`,
  and `download-label`. Always underlined, with visited, hover, current-page, focus, and forced-colors
  styles from `--gs-link-*` tokens; the page's own CSS wins. Adds the semantic tokens
  `--gs-size-icon-inline` and `--gs-space-icon-inline`, and the `gesso-ui/link` export.
- 3ad9d97: Add `<gs-listbox>` and `<gs-option-group>`, following the WAI-ARIA APG Listbox pattern: a
  list that stays open, from which people select one option or, with `multiple`, several. Uses the
  same `<gs-option>` as Select. With one selection the arrow keys select as they move
  (`activation="manual"` makes them only move, with Space or Enter to select). With `multiple`, the
  APG's recommended keys work the same in every browser: Space toggles, Shift + arrows and Shift +
  Space extend, Control / Command + Shift + Home / End select to an end, and Control / Command + A
  selects all. A click toggles, and Shift + click selects a range. Options can be grouped under
  visible headings. Form-associated: one entry per selected option, `required`, reset, and restore;
  native-shaped `input` and `change`. Themed with `--gs-listbox-*` tokens and the new
  `--gs-size-listbox`. Adds the `gesso-ui/listbox` export. Select's list movement now lives in a
  shared internal module, with no change to Select's behavior.
- 4ded6da: Add a locale registry for the text components show and announce on their own.
  `registerTranslation({ $code, $name, ...terms })`, exported from `gesso-ui` and `gesso-ui/localize`
  (and `dist/cdn/localize.js`), translates the 25 built-in terms (Dialog's "Close", Link's hints,
  Combobox's "5 suggestions", Carousel's button names, and the rest) for every component at once.
  Each element uses its own `lang`, the nearest ancestor's (across shadow roots), or `<html lang>`,
  falling back from a region to its language to English, and updates when `<html lang>` changes or a
  translation is registered. One registry is shared on `globalThis` by every copy of Gesso on a
  page. Only English ships. The per-element attributes and formatters (`close-label`,
  `resultsFormatter`, …) still win; **their properties now read `undefined` until set**, meaning
  "use the locale", where they used to hold the English text. Types: `GsTranslation` and
  `GsTranslationTerms`.
- 8fd4441: Add `<gs-menu-button>`, `<gs-menu-item>`, and `<gs-menu-group>`, following the
  WAI-ARIA APG Menu Button pattern. A native button (styled and themed like `<gs-button>`)
  opens a `role="menu"` popup; Enter, Space, and the arrow keys open it, the arrows move through
  items and wrap, Home and End go to the ends, typing jumps to an item, and Escape or Tab closes it.
  Items can be actions, checkbox items, or radio items grouped by `<gs-menu-group label>`, with
  `<hr>` separators, icons, and shortcut hints (`keyshortcuts` announces a real shortcut). Choosing
  an item closes the menu and focuses the button before the item's `click` listeners run, then
  fires `gs-select` with `{ item, value, checked }`. Themed with `--gs-button-*` and
  `--gs-menu-*` tokens. Adds the `gesso-ui/menu-button` export.
- 3ad9d97: Add `<gs-menubar>` and `<gs-menu>`, following the WAI-ARIA APG Menu and Menubar pattern:
  a persistent bar of `<gs-menu-item>` elements, each opening the `<gs-menu>` that follows it,
  with submenus the same way inside menus. One Tab stop that remembers the last item; arrow keys
  along the bar and through the menus (Right / Left open and close submenus and move between the
  bar's menus), Home and End, type-ahead, Escape back to the opening item; checkbox and radio items
  from Menu Button; disabled items focusable but inert. A click opens the first menu, then hover
  moves between menus, as in desktop menubars. `gs-select` on the menubar reports the item
  chosen; each `<gs-menu>` follows the open contract (`open`, `show()`, `hide()`, `toggle()`, and
  the open and close events for user actions). Themed with `--gs-menubar-*` tokens; menus reuse
  Menu Button's `--gs-menu-*` tokens. `label`, `labelledby`, and `orientation` (horizontal or
  vertical). Adds the `gesso-ui/menubar` export.

  `<gs-menu-item>` gains a `submenu-indicator` part (its chevron when it opens a submenu). Menu
  Button's activation code moves to a shared internal module; its behavior is unchanged.

- 8fd4441: Add `<gs-meter>`, following the WAI-ARIA APG Meter pattern: a native `<meter>` (visually
  hidden) carries the role, name, and value for screen readers, and a bar drawn from tokens looks
  the same in every browser. Takes the native `value`, `min`, `max`, `low`, `high`, and `optimum`;
  a `label` slot or `label` names it; `value-text` is read instead of a percentage and shown beside
  the bar. The fill is colored good, fair, or poor by the native region rules (read it from
  `region`). Themed with `--gs-meter-*` tokens. Adds the `--gs-size-meter` token (a bar's default
  minimum width) and the `gesso-ui/meter` export.
- 3ad9d97: Add `<gs-multi-thumb-slider>`, following the WAI-ARIA APG Slider (Multi-Thumb) pattern with two
  native `<input type="range">` in a shadow `<fieldset>`. The thumbs never pass each other, and each
  thumb's limits follow the other's value (its native `min` / `max`). `lowerValue` / `upperValue`
  (defaults from `lower-value` / `upper-value`, the whole range unless set), `setValues()`,
  `min-gap`, `page-step`, and `stepUp(thumb)` / `stepDown(thumb)`. Each thumb is named by the label
  plus `lower-label` / `upper-label` ("Minimum" / "Maximum"); `valueFormatter(value, thumb)` gives
  words, read and shown at the end of the label row. Pressing the track moves the nearer thumb;
  when the thumbs meet, the drag direction picks one. Form-associated: both values under `name`,
  or under `lower-name` / `upper-name`; reset and restore. Themed with
  `--gs-multi-thumb-slider-*` tokens, each falling back to the matching Slider token. Adds the
  `gesso-ui/multi-thumb-slider` export.

  Slider: Firefox no longer fires an extra `change` from a key that changes nothing after a Page key
  or a right-to-left arrow. Its key rules now come from the shared range module. A
  `<gs-tooltip>` can now describe more than one element of a component (both thumbs here).

- 07c6c32: Overlays fade and scale as they appear and go: `<gs-tooltip>`, `<gs-popover>`, the lists of
  `<gs-select>` and `<gs-combobox>`, the menus of `<gs-menu-button>` and `<gs-menubar>`, and
  `<gs-dialog>`, `<gs-alert-dialog>`, and `<gs-command-palette>` (the backdrop fades too). The
  closing fade runs where the browser can transition `overlay` and `display` (Chromium); elsewhere
  the overlay goes at once. Nothing waits for the motion, so focus and events are unchanged, and
  there is none under `prefers-reduced-motion: reduce`. New tokens: `--gs-motion-overlay-scale`
  (semantic, `0.96`), and `--gs-tooltip-motion-duration`, `--gs-select-motion-duration`,
  `--gs-combobox-motion-duration`, `--gs-menu-motion-duration`, and
  `--gs-dialog-motion-duration`. `<gs-drawer>` keeps its slide.
- 3d7e671: Add `<gs-pagination>`: Previous, the first and last pages, the pages near the current one with
  "…" for the gaps, and Next, in a `<nav>` landmark named "Pagination" (or `label`). There is no
  WAI-ARIA APG pagination pattern; its parts follow the Link and Button patterns. With `href` (a URL
  template with `{page}`) the pages are native links; without it they are buttons that set `page`,
  with the new page announced unless `quiet`. Choosing a page fires cancelable
  `gs-before-select` (canceling a link's stops its navigation, so a router can take over), then
  `gs-select`. The current page has `aria-current="page"`, and each page is named "Page 3" while showing
  "3". `total-pages`, `sibling-count`, and `boundary-count` shape the list, and a compact layout
  (always with `compact`) fits narrow spaces. `previous-label` and `next-label` override the built-in
  text. Adds the `gesso-ui/pagination` export.
- 3d7e671: Add `<gs-popover>`: a non-modal panel of content and controls that opens next to the button
  that shows it, above the page. `for` attaches it to its trigger, so a `<gs-button>` or a plain
  `<button>` works, and the popover keeps the trigger's `aria-expanded` up to date. The rest of the
  page stays usable; the panel closes on Escape, a press outside it, or focus moving away. Focus moves
  into the panel when it opens and back to the trigger when it closes. Named by its `heading` slot or
  `label`; `placement` sets the side, and it flips when there's no room. Follows Gesso's open contract (`open`, `show()`, `hide()`,
  `toggle()`, `gs-before-open`, `gs-open`, `gs-before-close`, `gs-close`). Adds the
  `gesso-ui/popover` export.
- 553f70d: Add `<gs-progress>`, a progress bar or spinner with the ARIA `progressbar` role: a native
  `<progress>` (visually hidden) carries the role, name, and value for screen readers, and a bar, or
  a ring with `shape="ring"`, drawn from tokens looks the same in every browser. Takes the native
  `value` and `max`; with no `value` it's indeterminate (`:state(indeterminate)`), sweeping a segment
  or turning an arc, and fading in place under reduced motion. A `label` slot or `label` names it,
  else the new `loading` locale term ("Loading"); `value-text` is read instead of a percentage and
  shown beside it. Themed with `--gs-progress-*` tokens. Adds the `--gs-motion-duration-loop`
  token (1.5s), the `loading` translation term, and the `gesso-ui/progress` export.
- 1ca15db: Add `variant="segmented"` to `<gs-radio-group>`: the radios are drawn as joined buttons, in a row
  (`orientation="horizontal"`) or a column, with the checked one filled. It is the same radio
  group: the same names and states for screen readers, keys, focus, and form value. A row that
  doesn't fit its space becomes a column, shown by the new `:state(stacked)`. Themed with the new
  `--gs-radio-group-segment-bg`, `-segment-fg`, `-segment-bg-hover`, `-segment-radius`, and
  `-segment-padding-inline` tokens, and the group's existing checked, edge, read-only, disabled, and
  focus-ring tokens. The default look is unchanged. Exports `RADIO_GROUP_VARIANTS` and the
  `GsRadioGroupVariant` type.
- 3ad9d97: Add `<gs-radio-group>` and `<gs-radio>`, following the WAI-ARIA APG Radio Group pattern:
  native radios rendered in the group's shadow fieldset (role `radiogroup`), one for each
  `<gs-radio>`, whose content is its label. The group's `value` is the live choice; `checked` on
  a radio marks the default. The arrow keys move and check, wrap at the ends, and skip disabled
  radios in every browser, following the writing direction; Space and Tab are native; Enter clicks
  the form's submit button, as native radios do. `label` / `label` slot, `hide-label`, `hint` /
  `hint` slot, and `error` on the group, `label` and `hint` on each radio, `orientation`
  (`vertical` or a wrapping `horizontal` row), `required`, `disabled`, and form participation
  (`name=value`, reset, restore, validity). Native-shaped `input` and `change` on the group. Themed
  with `--gs-radio-group-*` tokens that fall back to Checkbox's. Adds the `gesso-ui/radio-group`
  export. `whenKeyUnhandled()` and `clickDefaultButton()` move out of the text field mixin into
  shared helpers (internal; no change for Input or Spinbutton).
- 688e099: Add `<gs-random-content>`: shows one of its children chosen at random (or `count` of them),
  leaving the others in the markup, untouched and unrendered, so they're out of the accessibility
  tree, the Tab order, and find-in-page. `mode` (`unique`, `random`, `sequence`) decides the next
  set; `selected-index` picks one; `next()` shows another. `autoplay` rotates every `interval`
  milliseconds on Carousel's timing rules (pauses for focus, the mouse, and a hidden page; starts
  paused under reduced motion), with `play()` and `pause()` for the page's own pause button, which
  the docs require. `animation` fades newly shown items in (`fade`, `fade-up`, `fade-down`,
  `fade-start`, `fade-end`), themed with the `--gs-random-content-animation-*` tokens.
  `gs-select` fires for the first choice (`cause: 'initial'`) and each rotation step
  (`cause: 'rotation'`). Carousel's rotation timer moves to shared internal code, unchanged in
  behavior. Adds the `gesso-ui/random-content` export.
- 563723b: Renamed the library from Minnow to Gesso, and made the Paint Pot palette the default theme.

  - Package: `minnow` is now `gesso-ui` (`import 'gesso-ui'`, `gesso-ui/button`, `gesso-ui/utilities/layout.css`,
    `dist/cdn/gesso.js`).
  - Elements: `minnow-*` is now `gs-*` (`<gs-button>`, `<gs-option>`), and classes `Minnow*` are
    now `Gs*` (`GsButton`).
  - Events: `minnow-*` is now `gs-*` (`gs-open`, `gs-before-close`, `gs-select`).
  - CSS custom properties: `--minnow-*` is now `--gs-*`; the theme attribute `data-minnow-theme` is
    now `data-gs-theme`.
  - Utility classes: `mn-*` is now `gs-*` (`gs-stack`, `gs-visually-hidden`).
  - Default colors: warm paper surfaces, ink-violet neutrals, and a magenta accent
    (`--gs-color-action-bg` is `#b0266f`) replace the green "Loft" palette. Every semantic token
    keeps its name; success colors stay green. New global tokens: `--gs-color-gray-25` (the page
    surface) and the `--gs-color-magenta-*` scale.

- be64dd4: Add `<gs-select>` and `<gs-option>`: a select-only combobox following the WAI-ARIA APG
  Combobox pattern and its Select-Only example. The combobox, its label, the listbox, and the
  options render in the shadow root, linked by same-tree IDs, with `aria-activedescendant` for the
  active option. Every key in the example's keyboard tables, type-ahead, and the example's commit
  rules (focus leaving commits). Form-associated with native selection rules (`selected` as the
  default, last one wins, first enabled option otherwise), `required` with a placeholder option,
  the native validation message anchored to the combobox, reset, and restore; native-shaped
  `input` and `change`. Follows the open contract. The list is shown in the top layer with the
  Popover API and CSS anchor positioning, start-aligned, at least as wide as the combobox, and
  scrolling within `--gs-select-listbox-max-block-size`. A `<gs-tooltip>` can describe it.
  Adds the `gesso-ui/select` export.
- 3ad9d97: Add `<gs-slider>`, following the WAI-ARIA APG Slider pattern with a native
  `<input type="range">` in its shadow root, drawn from tokens the same in every browser. Takes
  `min`, `max`, `step`, and `value` as numbers; Page Up and Page Down move a tenth of the range or
  `page-step`; arrow keys follow the track in right-to-left and vertical sliders in every browser.
  `value-text` and a `valueFormatter` function give words for the value, read and shown; the value
  is shown beside the label unless `hide-value` is set. `orientation="vertical"`, `label`, `hint`,
  `start`, and `end` slots. Form-associated: submits, resets, and restores like a native range.
  Themed with `--gs-slider-*` tokens. Adds the shared range value model
  (`src/internal/range.ts`) and the `gesso-ui/slider` export.
- 2a19b4f: **Breaking:** highlighted and selected list items are now a solid fill in the action color with
  matching text, instead of a pale tint with a bar at the leading edge, and the bar's tokens are
  removed. The background and text tokens now fall back to `--gs-color-action-bg` / `-fg`; if
  you set them to a pale tint, pick a background with at least 3:1 contrast against the list.

  - `<gs-select>`: the active option. Removes `--gs-select-option-indicator-color` and
    `-width`.
  - `<gs-combobox>`: the active option. Removes `--gs-combobox-option-indicator-color` and
    `-width`.
  - `<gs-command-palette>`: the active item, its description and shortcut hint included; an
    active disabled item shows a ring instead. Removes
    `--gs-command-palette-item-indicator-color` and `-width`.
  - `<gs-menu-button>`: the focused item; a focused disabled item shows a ring instead. Removes
    `--gs-menu-item-indicator-color` and `-width`.
  - `<gs-menubar>`: focused items in the bar and its menus, as Menu Button's.
  - `<gs-tree>`: the selected row; its focus ring is drawn in the row's text color. Removes
    `--gs-tree-indicator-color` and `-width`.
  - `<gs-treegrid>`: the selected row; its focus rings are drawn in the row's text color.
    Removes `--gs-treegrid-indicator-color` and `-width`.

- 3ad9d97: Add `<gs-spinbutton>`, following the WAI-ARIA APG Spinbutton pattern with a native
  `<input type="number">` in the same field as `<gs-input>` (label, hint, error, `start` /
  `end` adornments). `value` is a number, or `null` when empty; `min`, `max`, and `step` work as on a
  native number field, including validation. Gesso adds Home and End (to the limits), Page Up and
  Page Down (`page-step`, default a tenth of the range), − and + buttons named by `decrement-label`
  / `increment-label` (out of the Tab order, marked unavailable at a limit, `no-buttons` to hide
  them), an announcement when a button is pressed from outside the field, `valueFormatter` words
  for screen readers, and a field the mouse wheel doesn't change. Form-associated: submits the
  number as typed; reset and restore; Enter submits. Themed with `--gs-spinbutton-*` tokens,
  each falling back to the matching Input token, and a new `--gs-size-spinbutton` width token.
  Adds the `gesso-ui/spinbutton` export.

  Input: its field now comes from an internal text field shared with Spinbutton (no API change).
  Enter now submits a form whose default button is a `<gs-button type="submit">`; before, it
  did nothing.

- b5af20b: Add `<gs-switch>`: an on/off control following the WAI-ARIA APG Switch pattern, with
  `role="switch"` and its states set on the element through `ElementInternals`. Space and Enter
  toggle it; an external `<label for>` and `aria-label` / `aria-labelledby` / `aria-describedby`
  on the element apply to the switch itself. Form-associated (`name`, `value`, `required`, the
  `checked` attribute as the default state, reset and restore) with the native validation API;
  native-shaped `input` and `change` events; `label` for switches without visible text; parts and
  `--gs-switch-*` tokens. Adds the `gesso-ui/switch` export.
- 3ad9d97: Add `<gs-table>`, following the WAI-ARIA APG Table pattern and its Sortable Table example. It
  wraps your own native `<table>`, which keeps all its semantics. Mark a column sortable with
  `data-sort` (or `data-sort="number"`) on its header: Gesso adds a sort button with a direction
  icon, keeps `aria-sort` on the sorted column only, reorders each `<tbody>` with locale-aware,
  number-aware, stable comparison (`data-sort-value` overrides a cell's text), and announces "Sorted
  by Age, ascending" in a polite status (`sortFormatter`). `gs-before-sort` is cancelable so a
  framework can sort its own data and call `sort()`; `gs-sort` follows. A table wider than its
  container scrolls inside it, and the container is a named Tab stop only while it scrolls with
  nothing focusable inside (Safari doesn't make scrollers focusable). `striped`, `compact`, and
  `sticky-header`; themed with `--gs-table-*` tokens and the new `--gs-size-table`, through a
  zero-specificity stylesheet adopted once into the table's root. Window Splitter's scroll-region
  rule moves to a shared internal module, with no change in behavior. Adds the `gesso-ui/table`
  export.
- 8fd4441: Add `<gs-tabs>`, `<gs-tab>`, and `<gs-tab-panel>`, following the WAI-ARIA APG Tabs
  pattern. The tabs form one tablist with a single Tab stop; the arrow keys move between tabs
  (Up and Down when `orientation="vertical"`, mirrored in right-to-left), Home and End go to the
  ends, and by default the arrows also select (`activation="manual"` makes Enter or Space select
  instead). Tabs and panels pair by order and are linked through element reflection, so no IDs are
  needed. Name the set with `label` or `labelledby`. Selection is shown by a bar and stronger text,
  themed with `--gs-tabs-*`, `--gs-tab-*`, and `--gs-tab-panel-*` tokens. User
  selections fire a cancelable `gs-before-select`, then `gs-select`. Adds the `gesso-ui/tabs`
  export.
- 3d7e671: Add `<gs-tag>` and `<gs-tag-group>`: short labels for values, such as an applied filter or a
  chosen recipient. `removable` adds a "Remove" button (named with `remove-label`) that fires
  `gs-remove` with the tag's `value`; the page removes the tag, so it works with frameworks that
  own their markup. A `<gs-tag-group>` makes its tags a named list (`label`), moves focus to the next
  remove button when one is removed (to the group when none is left), and says what was removed. `variant` sets the
  tone (`info`, `success`, `warning`, `danger`, or neutral), and the `start` slot takes an icon or
  avatar. Adds the `gesso-ui/tag` export.
- 14245b0: Add `<gs-textarea>`, a multi-line text field on Input's shared field: the same `label`, `hint`,
  and `error` (wired to a native `<textarea>` in the shadow root), user-invalid timing, form
  association, and `variant` looks. It grows with its text from `rows` lines (default 3) to
  `max-rows` (`resize="auto"`, the default), or has a vertical handle (`resize="vertical"`) or a fixed
  height (`resize="none"`). With `maxlength` it shows a count ("120 / 500"; `hide-count` hides it),
  read with the field as "120 of 500 characters" and announced politely near the limit ("20
  characters left") a second after typing pauses; `countFormatter` overrides the text. Enter adds a
  line and never submits. Adds the locale terms `characterCount` and `charactersLeft`, the
  `--gs-textarea-*` tokens (with the count's body-sm type tokens), and the `gesso-ui/textarea`
  export. A form with one Input and a Textarea now submits on Enter in the Input, as natively: a
  textarea doesn't count as a field that blocks implicit submission.
- 3d7e671: Add `<gs-toast>` and `<gs-toast-region>`: short notifications in a corner of the screen,
  announced without moving focus (`role="status"`, or `alert` with `assertive`). One region per page
  stacks them, shows up to `max` at a time at its `placement`, and gives keyboard users a way in with
  F8 (`hotkey`). A toast stays at least 5 seconds (`duration`, 6 by default; `0` stays until closed),
  waits while the pointer or focus is on the toasts or the page is in the background, and never times
  out when it has buttons in its `actions` slot. `variant` sets the tone; the `heading` and `icon`
  slots are optional. Shown with the region's `toast()` for text,
  or by adding a `<gs-toast>` and calling `show()`; fires
  `gs-before-close` and `gs-close`. The region moves into an open modal dialog so its toasts
  stay usable. Adds the `gesso-ui/toast` export.
- 2a19b4f: `<gs-toolbar>` has a new default look and an optional one-row layout.

  - **New look:** a flat band in `--gs-color-surface-raised` with no border, 4px / 8px padding,
    and a 4px gap; separators are lighter (`--gs-color-border-subtle`) and stop 8px short of the
    row's edges. The token names are unchanged; their defaults changed (`--gs-toolbar-bg`,
    `-gap`, `-padding`, `-border-width`, `-separator-color`). Separators now use
    `--gs-border-width` rather than `--gs-toolbar-border-width`. To keep the old look, set
    `--gs-toolbar-bg: var(--gs-color-surface)`, `--gs-toolbar-border-width: 1px`,
    `--gs-toolbar-gap: var(--gs-space-2)`, `--gs-toolbar-padding: var(--gs-space-1)`,
    and `--gs-toolbar-separator-color: var(--gs-color-border)`.
  - **Quiet buttons:** a `<gs-button>` or `<gs-menu-button>` with no `variant` inside a
    toolbar has no fill until hovered, its icons in the subtle text color, and a pressed toggle in
    the solid action color. A button with a `variant` keeps its look. A `<gs-copy-button>` in a
    toolbar is quiet too: no fill or edge, 40px tall, and its icon after the label.
  - **`overflow="expand"`:** one row, with the controls that don't fit behind a "More controls"
    button (`more-label`, the new `moreControls` locale term) that shows them as more rows. Adds
    `open`, `show()`, `hide()`, `toggle()`, the read-only `overflowing`, the open-contract events,
    the `row`, `toggle`, and `overflow` parts, `:state(overflowing)`, and
    `--gs-toolbar-toggle-bg-open`.
  - `<gs-button>`: new `--gs-button-fg-pressed`, a pressed toggle's text color.

- 3ad9d97: Add `<gs-toolbar>`, following the WAI-ARIA APG Toolbar pattern: the `toolbar` role on the
  element (named by `label` or `labelledby`, `orientation` horizontal or vertical), and a roving
  tabindex over the controls inside it, native or Gesso, at any depth, so the toolbar is one Tab
  stop. Left / Right (Up / Down when vertical) move between the controls, wrapping and following the
  writing direction; Home and End go to the ends; Tab returns to the control that last had focus.
  Each control keeps the keys it needs: a menu or list while open, a spinbutton's steps, a slider's
  arrows, a text field's caret (Left / Right move on only at the start or end of the text). Inside a
  toolbar, a radio group's radios are reached one at a time, and Up / Down move between them without
  checking. Separators (`role="separator"` children) are drawn as lines. Themed with
  `--gs-toolbar-*` tokens. Adds the `gesso-ui/toolbar` export.

  Switch, Radio Group, Menu Button, Select, Input, Spinbutton, and Slider gain a package-internal
  hook for the toolbar; nothing changes outside a toolbar.

- 2250ab3: Add `<gs-tooltip>`: a description shown on hover and keyboard focus, following the WAI-ARIA
  APG Tooltip pattern (work in progress) and WCAG 2.2 SC 1.4.13 (dismissible with Escape,
  hoverable, persistent). The host has role `tooltip`, and the trigger's focusable element
  references it as its description through element reflection, including the inner button of
  `<gs-button>` and the inner input of `<gs-checkbox>`. Shown in the top layer with the
  Popover API and placed with CSS anchor positioning (`placement`, flips when there is no room).
  Follows the open contract. Adds the semantic tokens `--gs-shadow-raised`,
  `--gs-popup-max-inline-size`, and `--gs-popup-max-block-size`, and the `gesso-ui/tooltip`
  export. Button and Checkbox can now be described by a tooltip.
- 3ad9d97: Add `<gs-treegrid>`, `<gs-treegrid-row>`, and `<gs-treegrid-cell>`, following the
  WAI-ARIA APG Treegrid pattern. Rows nest the way the hierarchy does: a row holds its cells, then its
  child rows, and the columns line up at every level through CSS subgrid. Each row's `row` role and
  states sit on a shadow element (a row can't contain rows); level, position, and set size are
  declared on every row. `header` on the first row gives column headers, and `row-header` a row's
  header cell. One Tab stop roves over rows and cells (rows first): Right and Left open, close, and
  move between the row and its cells; Up / Down keep the column; Page Up / Page Down, Home / End,
  and Control + Home / End. A cell's single link or button takes its focus, and Tab walks the focused
  row's widgets, then leaves (Gesso sets `tabindex="-1"` on widgets in other rows and gives the
  author's value back). Rows use the open contract (`open`, cancelable `gs-before-open` /
  `gs-before-close`, `gs-open` / `gs-close` bubbling from the row); focus inside a closing
  row moves to it. `selection="single"` or `"multiple"` (Treeview's keys and clicks);
  `gs-select` (`{ row }`) and `gs-activate` (`{ row, cell }`). `branch` and `busy` for child
  rows that load on open. Themed with `--gs-treegrid-*` tokens. Adds the `gesso-ui/treegrid`
  export.
- 3ad9d97: Add `<gs-tree>` and `<gs-tree-item>`, following the WAI-ARIA APG Tree View pattern. Items
  nest the way the tree does; an item's own text is its label and its child items go into a shadow
  `group`, so names stay the item's own and levels are right. Level, position, and set size are
  declared on every item. One Tab stop (roving tabindex); Up / Down, Right (open, then into), Left
  (close, then to the parent), Home / End, type-ahead, and `*`. Branches use the open contract
  (`open`, cancelable `gs-before-open` / `gs-before-close`, `gs-open` / `gs-close`
  bubbling from the item); focus inside a closing branch moves to it. `selection="single"` (Enter,
  Space, or a click selects; selection doesn't follow focus) or `"multiple"` (Listbox's keys and
  clicks); `gs-select` and `gs-activate` (`{ item }`). `branch` and `busy` for children that
  load on open; `disabled` items are reachable but not selectable. Themed with `--gs-tree-*`
  tokens. Adds the `gesso-ui/treeview` export.
- 99d461a: Add a type scale of 13 roles: `display-lg`, `display-md`, `headline-lg`, `headline-md`,
  `headline-sm`, `title-md`, `title-sm`, `body-lg`, `body-md`, `body-sm`, `label-md`, `label-sm`, and
  `caption`. Each role has four tokens (`--gs-type-<role>-font-size`, `-line-height`,
  `-font-weight`, `-letter-spacing`) and a utility class, `gs-type--<role>`, with `@sm`, `@md`,
  `@lg`, and `@xl` variants. Display and headline sizes are fluid between 40em and 80em wide and
  still grow with browser zoom. New global steps: font sizes 22, 28, 36, 40, and 48, four fluid
  sizes, and line heights 1.1, 1.25, 1.3, and 1.4. Components are unchanged.
- 8fd4441: Add utility classes: plain CSS exported as `gesso-ui/utilities/layout.css` (stack, cluster, split,
  flank, frame, grid, flex and wrapping, gaps, alignment, justify) and `gesso-ui/utilities/style.css`
  (text and background colors, borders, native resets, prose, `gs-defined` and `gs-loading` for
  FOUC and FOUCE, rounding, text, visually hidden). Classes are `gs-<utility>[--<modifier>][@<bp>]`,
  take every value from tokens, and stay at one class of specificity; responsive variants use em
  breakpoints (`sm` 40em, `md` 48em, `lg` 64em, `xl` 80em). Adds type tokens
  (`--gs-font-size-*`, `--gs-line-height-*`, `--gs-letter-spacing-*`,
  `--gs-measure`, `--gs-font-family-code`), link colors (`--gs-color-link`,
  `--gs-color-link-visited`), and `--gs-size-grid-min`.
- 3ad9d97: **Breaking:** in Input, Spinbutton, Select, Slider, Multi-Thumb Slider, Meter, Checkbox, and
  Switch, the `label` attribute is now the visible label, as plain text. Before, it was an
  invisible name (`aria-label`). The label slot (`label`; the default slot in Checkbox and Switch)
  is still there for markup and wins when both are set: the attribute's text is the slot's
  fallback content, in the same label element. To keep a label invisible, add the new `hide-label`
  attribute: the label is visually hidden and stays the accessible name. Button's icon-only
  `label`, Dialog's, and Feed's are unchanged (invisible names). Migrate by adding `hide-label`
  wherever `label` was meant to be invisible (for example a checkbox in a table row).
- 3ad9d97: Add width utilities to `gesso-ui/utilities/layout.css`: `gs-width--{xs,sm,md,lg,xl}` (a width that
  never overflows its container), `gs-width--full`, `gs-max-width--{xs,sm,md,lg,xl}`, and
  `gs-max-width--measure` (the prose line length). The sizes come from new
  `--gs-width-{xs,sm,md,lg,xl}` tokens (16, 20, 24, 32, 36rem), so a theme can change them.
- 3ad9d97: Add `<gs-window-splitter>`, following the WAI-ARIA APG Window Splitter pattern: two panes
  (`primary` and `secondary` slots) with a focusable separator between them whose value is the
  primary pane's size, in percent. The arrow keys move it on screen (Left / Right for side-by-side
  panes, Up / Down for stacked ones), Home and End go to `min` and `max`, Enter collapses and
  restores the primary pane, and it can be dragged; a click without a drag collapses and restores
  it. `orientation`, `primary-position`, `collapsed`, `fixed` (collapse only), `step`,
  `labelledby` or `label` to name it after the primary pane, and `valueFormatter` for words.
  `gs-resize` fires with `{ value, collapsed }` on every change the user makes. A pane that
  scrolls with nothing focusable inside becomes a Tab stop so it can be scrolled from the keyboard.
  Themed with `--gs-window-splitter-*` tokens. Adds the `gesso-ui/window-splitter` export.

### Patch Changes

- 563723b: `<gs-copy-button from>` copies the value of a `<gs-input>`, as it does for a native
  `input`, `textarea`, or `select`; before, it copied the field's label and hint text.
- 7a8476d: Dialog, Alert Dialog, Drawer, and Command Palette no longer close by themselves when `hide()` is followed quickly by `show()`. The browser's `close` event for the first close could arrive after the reopen and close the dialog again, firing `gs-close`.
- 61f176c: Select and Listbox keep a `value` set before an option with that value exists, and select that option when it's added, unless the user or code chooses another first. Svelte and Angular set `value` before they render the options, so the value was lost and the first option was shown.
- 4e1b49d: Loading Gesso twice on one page (the CDN files and a bundled copy, say) no longer throws. The first copy
  defines the elements; the second logs one warning and defines nothing.
- b2f2315: Elements no longer write their default values onto themselves as attributes, so a page gets only
  the attributes its author wrote, and a framework hydrating server-rendered markup no longer
  reports them as mismatches. An unknown value an author wrote (`orientation="Vertical"`) is also
  left as written; the property still reads the default. Styling is unchanged. If your CSS selected a
  default from its attribute (`gs-input[variant='outlined']`), select the element without it.

  - `<gs-alert>`: `variant`.
  - `<gs-carousel>`: `picker`.
  - `<gs-checkbox>` and `<gs-switch>`: `value`.
  - `<gs-combobox>`: `completion`.
  - `<gs-comparison>`: `orientation` and `position`.
  - `<gs-file-upload>`: `accept`.
  - `<gs-input>`: `type` and `variant`.
  - `<gs-listbox>`: `activation`.
  - `<gs-menubar>`: `orientation`.
  - `<gs-multi-thumb-slider>`: `min`, `max`, `step`, and `min-gap`.
  - `<gs-progress>`: `shape`.
  - `<gs-radio>`: `value`; `<gs-radio-group>`: `orientation`.
  - `<gs-slider>`: `min`, `max`, `step`, and `orientation`.
  - `<gs-spinbutton>`: `step`.
  - `<gs-tabs>`: `activation` and `orientation`.
  - `<gs-textarea>`: `rows`, `resize`, and `variant`.
  - `<gs-toolbar>`: `orientation`.
  - `<gs-tooltip>`: `for` and `placement`.
  - `<gs-tree>` and `<gs-treegrid>`: `selection`.
  - `<gs-window-splitter>`: `value`, `min`, `max`, `step`, `orientation`, and `primary-position`.

- 688e099: Carousel: automatic rotation pauses for the mouse only once the pointer moves over the carousel.
  Before, content scrolled under a pointer that wasn't moving (or a pointer position the browser kept
  after the mouse left the page) paused rotation with nobody pointing at it.
- 2a19b4f: Fix `<gs-tooltip>` pointing at empty space when its trigger's element is wider than the
  control inside it, for example a `<gs-menu-button>` or `<gs-button>` stretched across a
  flex column, or a field with its label above it. The tooltip now centers on the control it
  describes (the inner button, field, or range); a trigger with two controls, such as
  `<gs-multi-thumb-slider>`, still centers on the whole element.
- 07c6c32: `<gs-tooltip>` no longer moves the elements next to it when it opens: in a flex or grid
  container with a gap, the open tooltip took a place in the row and shifted its neighbors by the
  gap. It is now out of the page's flow.
- 688e099: Framework typings: `dist/types/elements.d.ts` no longer imports `File` and `FileList` from the
  package (they are browser types, used by File Upload), so the React, Preact, Solid, Vue, and Svelte
  typings compile again.
