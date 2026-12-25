# `sta-timeline` specification

**Status:** Approved 2026-12-16 (Stage 2), amended 2026-12-16 by Stage 2b (amendments V1–V2,
below); Stage 2b done (`timeline.visual.md`); Stages 3 (scaffold), 4 (semantics), 5 (keyboard
and focus), 6 (styling), and 7 (tests) done 2026-12-16, and 8 (docs) 2026-12-17 (see their
results sections); Stage 9 next: its test page, scenarios, and result tables are ready
(below).

## Assumptions

- WCAG 2.2 AA; the last 2 versions of Chrome, Edge, Firefox, and Safari (macOS and iOS); Lit 3.3,
  shadow DOM (CLAUDE.md section 2).
- Backlog row 60 (`docs/robustness-backlog.plan.md` C9) leaves "component or utility classes" to
  this stage; decision A below makes that call and needs the reviewer's approval.
- Format Date (row 53) and Icon (row 43) are soft dependencies: an item takes the author's own
  `<time>` today and a `<sta-format-date>` once it exists; a marker takes any element, `<sta-icon>`
  included.
- Nothing here is measured yet. Claims about axe and the accessibility tree are carried over from
  measurements made for Tag and Breadcrumb (cited), and are re-measured in Stage 4.

## Summary

|                 |                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Element         | `sta-timeline` (sub-element: `sta-timeline-item`)                                                                         |
| Class           | `StaTimeline`, `StaTimelineItem`                                                                                          |
| APG pattern     | None: a static list. Parts follow no widget pattern; the horizontal scroller follows the section 5 scrolling-regions rule |
| Native element  | `<ol>` / `<li>`, rendered in the shadow root (decision B); the gap it fills is below                                      |
| Form-associated | no                                                                                                                        |
| Open contract   | no                                                                                                                        |

**Purpose.** A list of dated events in the order they happened: an order's history, an account's
activity, a project's milestones, release notes. Each event has a marker on a line (the axis), an
optional status, and the author's content.

**The gap over a native `<ol>`** (CLAUDE.md section 1 asks Stage 1 to name it):

1. **Status in text, by rule.** A tone (`variant`) colors the marker, and the item's `status` text
   is always there to read, shown or visually hidden; a page can't ship a red dot with no word.
2. **Layouts that are hard to get right by hand:** the axis at the start or end, alternating sides,
   content opposite the event (a date across the axis), and a horizontal axis, each mirrored in
   right-to-left and falling back to one column in a narrow container.
3. **A horizontal timeline that overflows stays reachable by keyboard** in Safari, which doesn't
   make scrollers focusable: the shared `scroll-region.ts` gives the scroller a Tab stop only while
   it needs one (section 5, "All (scrolling regions)"). This is the behavior that a CSS-only
   pattern can't supply (`docs/guides/design-system-guide.md` 3.4, criterion 2).
4. **Consistent theming** through component tokens and the shared tone vocabulary.

**Use cases**

- Order tracking: "Ordered, Packed, Shipped, Delivered", the last one in progress.
- Activity or audit log on a record page, newest first.
- Project milestones laid out horizontally across a wide page.
- Release history with the version and date opposite each entry.

**Non-goals**

- Progress through a task the user is doing (a wizard): that is Steps (row 59), with
  `aria-current="step"` and links between steps.
- Loading more events as the reader scrolls: that is a Feed of Cards (row 27).
- Interactive items (selecting, expanding): items hold the author's own links, buttons, or a
  Disclosure; the timeline adds no keys.
- Formatting dates: the author's `<time>` or a `<sta-format-date>` does that.
- Sorting: reading order is DOM order; the author puts events in the order they want read.

## APG pattern link

- Pattern: none. No APG pattern covers a static list of events. Interactive content inside items
  follows its own pattern (Link, Button, Disclosure).
- Examples read: none applicable.
- Native element: `<ol>` with `<li>` (an ordered list: the order carries meaning).
- What the native element already does: the `list` role with an item count ("list, 4 items"), each
  item a `listitem` with its position; no keyboard behavior and no focus.
- Where browsers diverge: Safari (WebKit) drops list semantics from a list styled with
  `list-style: none` unless it has an explicit `role="list"` (**verify**: long-standing WebKit
  behavior, to be measured in Stage 4 for an `<ol>` inside a shadow root). Mitigation: the shadow
  `<ol>` keeps `role="list"` (redundant in Chromium and Firefox, needed in WebKit), the one ARIA
  attribute this component writes.

## Deviations

| Deviation                        | Reason                                                                                      | Source / evidence                                                            |
| -------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `role="list"` on a native `<ol>` | WebKit drops a list's role when its markers are removed; the timeline draws its own markers | **verify** in Stage 4 (WebKit tree checked in Stage 9)                       |
| No APG pattern                   | None exists for a static list                                                               | CLAUDE.md 3.1 (no-pattern components list what they don't do: see Non-goals) |

## Roles, states, and properties

| Item                        | Value(s)                                          | Set on                                                                                          | Driven by               | Requirement                                                       |
| --------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------- |
| `list`                      | —                                                 | Shadow `<ol part="list">` (native, plus `role="list"` for WebKit)                               | Always                  | List semantics and item count                                     |
| Accessible name of the list | `label` text                                      | `aria-label` on the shadow `<ol>`                                                               | `label`                 | Needed when a page has more than one timeline; optional otherwise |
| `listitem`                  | —                                                 | Shadow `<li part="item">`, one per `sta-timeline-item`                                          | Each assigned item      | Position and count                                                |
| Item host                   | generic (no role)                                 | `sta-timeline-item`                                                                             | —                       | The `<li>` carries the role; the host adds none                   |
| Status text                 | the `status` text, or the `status` slot           | Shadow element in the item, before its content in DOM order; visually hidden with `hide-status` | `status`, `hide-status` | Status never by color alone (WCAG 1.4.1)                          |
| Marker and connector        | `aria-hidden="true"`                              | Item's shadow `marker` / `connector` parts                                                      | Always                  | Decorative; meaning is in the status text                         |
| Scroll stop                 | `tabindex="0"`, `role="region"`, named by `label` | Timeline's `base` part, only while horizontal, overflowing, and holding nothing focusable       | `scroll-region.ts`      | WCAG 2.1.1 (Safari)                                               |

## Keyboard

The timeline adds no keys (no APG keyboard table applies).

| Key                                              | Action                                                  | Provided natively?                                               | Test                                                                                                                              |
| ------------------------------------------------ | ------------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Tab / Shift + Tab                                | Moves through links and controls in items, in DOM order | yes                                                              | Tab order matches DOM order in every layout, including `alternate` and right-to-left                                              |
| Tab (horizontal, overflowing, nothing focusable) | Focuses the scroller                                    | Chromium and Firefox yes; WebKit no, added by `scroll-region.ts` | Tab reaches `base`; `base` loses `tabindex` once it stops overflowing or gains a link                                             |
| Arrow keys on the focused scroller               | Scroll                                                  | yes                                                              | Parity with a native focused scroller in the same engine (section 5, Playwright WebKit doesn't scroll; Safari checked in Stage 9) |

## Focus rules

- Focusable element: none of its own. Items' links and controls are the author's and keep their
  own focus. The `base` scroller is a Tab stop only under the scroll-region rule.
- Tab order: DOM order. Alternating sides and right-to-left change where an item is drawn, never
  its order (no CSS `order`, no `flex-direction: *-reverse` on the list).
- On removal of an item holding focus: the author's action, not the timeline's; nothing to restore
  (no overlay). Documented.
- Indicator: the scroller's ring uses `--sta-focus-ring-*` at 3:1; items' controls draw their own.

## Flagged risks

| Source (section 5 row or "new")                  | Difficulty                                                                                                                                                                                                   | Mitigation                                                                                                                                                                  | Status            |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| new: list semantics across the shadow boundary   | Tag measured that a shadow `<ul>` around one slot fails axe's `list` rule (tag.spec.md, Flagged risks). Breadcrumb's shadow `<ol>` with one `<li>` per item, each holding its own slot, is the passing shape | One shadow `<li>` per item, each holding a slot that item is assigned to (decision B); axe and Chromium's tree measured in Stage 4                                          | Planned           |
| All (slotted content); All (child upgrade order) | `slotchange` fires after the first render; markup parsed in one go connects the timeline before its items upgrade                                                                                            | Count items from light-DOM children in `willUpdate`; `customElements.upgrade(this)` in `connectedCallback`; a `childList` `MutationObserver` requests an update             | Planned           |
| Random Content (manual slots)                    | Writing `slot="…"` on the author's items is a light-DOM write                                                                                                                                                | Manual slot assignment (`slotAssignment: 'manual'`, `slot.assign()`), as Tree view and Random Content; nothing written on the author's elements                             | Planned           |
| All (scrolling regions)                          | A horizontal scroller with nothing focusable can't be scrolled from the keyboard in Safari; axe `scrollable-region-focusable`                                                                                | `src/internal/scroll-region.ts` on `base`, re-checked by a `ResizeObserver`; named by `label` while it is a stop                                                            | Planned           |
| All (inline-size containers)                     | The timeline is its own size container (for the narrow fallback), so a shrink-to-fit parent draws it 0px wide                                                                                                | `min-inline-size: min(var(--sta-timeline-min-inline-size, var(--sta-size-timeline)), 100%)` with a new `--sta-size-timeline` (decision F); tested in a centered flex column | Planned           |
| All (server rendering)                           | Manual slot assignment and `ResizeObserver` need `document`; Lit SSR doesn't render it                                                                                                                       | Policy: imports in Node, renders in the browser; added to `host-attributes.test.ts` and the hydration suite                                                                 | Planned           |
| Forced colors                                    | WebKit keeps a token-supplied `box-shadow`; a tone shown only by marker color disappears in forced colors                                                                                                    | No shadows; in forced colors the marker and connector use `CanvasText`, and the status text carries the tone                                                                | Planned           |
| new: WebKit list role with custom markers        | See Deviations                                                                                                                                                                                               | `role="list"` on the shadow `<ol>`                                                                                                                                          | Verify in Stage 4 |
| All (testing)                                    | No accessibility tree outside Chromium; CDP doesn't report `aria-setsize` / item counts                                                                                                                      | Assert DOM and axe in all three; Chromium's tree via CDP for role and name; item counts heard in Stage 9                                                                    | Known             |

## Semantics placement decision

- Branch: native element in the shadow root (section 3.3, first branch), in Breadcrumb's shape:
  `<div part="base">` → `<ol part="list" role="list">` → one `<li part="item">` per item → a
  manually assigned `<slot>` holding that `sta-timeline-item`.
- Why: an ordered list is exactly the semantics; the host-role alternative (Tag's
  `internals.role = 'list'` with `listitem` on each item) would set ARIA where a native element
  exists, which the placement rule allows only when the native element can't be used. Here it can.
- Accessible name: `label` → `aria-label` on the shadow `<ol>` (an author's `aria-label` on the
  host is not forwarded; documented, as for Select).
- Cross-tree relationships: none. The status text is inside the item's own shadow root and reads
  as part of the list item's content; nothing is referenced by ID.

## API

### `sta-timeline` properties and attributes

| Property          | Attribute          | Type                              | Default                     | Reflects | Observed | Native equivalent               | Description                                                                                                                                                                                                                                         |
| ----------------- | ------------------ | --------------------------------- | --------------------------- | -------- | -------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`           | `label`            | `string \| undefined`             | `undefined`                 | no       | yes      | `aria-label`                    | The list's accessible name, and the scroller's while it is a Tab stop                                                                                                                                                                               |
| `orientation`     | `orientation`      | `'vertical' \| 'horizontal'`      | `'vertical'` (`useDefault`) | yes      | yes      | — (`aria-orientation`'s values) | Axis direction. Horizontal falls back to vertical when the container is narrower than the narrow breakpoint (decision E)                                                                                                                            |
| `layout`          | `layout`           | `'start' \| 'end' \| 'alternate'` | `'start'` (`useDefault`)    | yes      | yes      | —                               | Vertical only: the axis at the inline start (content after it), at the inline end, or down the middle with items alternating sides. In a narrow container `alternate` and `end` draw as `start`. Ignored when horizontal (items sit below the axis) |
| `markerAlignment` | `marker-alignment` | `'start' \| 'center'`             | `'start'` (`useDefault`)    | yes      | yes      | —                               | Where a marker sits against its item: level with the first line, or centered on the item                                                                                                                                                            |

Why these names: `orientation` uses the ARIA word and values. `layout` is not `variant`, because it
changes arrangement, which the variant rule keeps out of `variant` (section 6). `marker-alignment`
names the thing aligned.

### `sta-timeline-item` properties and attributes

| Property     | Attribute     | Type                                                        | Default               | Reflects | Observed | Native equivalent | Description                                                                                                                                           |
| ------------ | ------------- | ----------------------------------------------------------- | --------------------- | -------- | -------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`    | `variant`     | `'info' \| 'success' \| 'warning' \| 'danger' \| undefined` | `undefined` (neutral) | yes      | yes      | —                 | Tone of the marker and status text (shared tone vocabulary; Badge's values). Unknown values read as neutral and warn once (`src/internal/variant.ts`) |
| `status`     | `status`      | `string \| undefined`                                       | `undefined`           | no       | yes      | —                 | Status text ("Delivered", "Failed"), the `status` slot's fallback. Shown before the content                                                           |
| `hideStatus` | `hide-status` | `boolean`                                                   | `false`               | yes      | yes      | —                 | Keeps the status text as read text and hides it visually (as `hide-label`)                                                                            |

Exported types: `TIMELINE_ORIENTATIONS`, `StaTimelineOrientation`, `TIMELINE_LAYOUTS`,
`StaTimelineLayout`, `TIMELINE_ITEM_VARIANTS`, `StaTimelineItemVariant`.

### Methods

None beyond `HTMLElement`'s. Neither element takes focus itself.

### Events

None. Native events from the author's content pass through.

### Slots

`sta-timeline`:

| Slot      | Expected content             | Fallback | Empty behavior                                                                                                |
| --------- | ---------------------------- | -------- | ------------------------------------------------------------------------------------------------------------- |
| (default) | `sta-timeline-item` elements | —        | An empty list; the `base` keeps no size. Other children aren't assigned (not rendered) and warn once per page |

`sta-timeline-item`:

| Slot       | Expected content                                                       | Fallback                      | Empty behavior                                                            |
| ---------- | ---------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------- |
| (default)  | The event: a heading, a `<time>`, text, links                          | —                             | —                                                                         |
| `opposite` | Content across the axis from the event, usually its `<time>`           | —                             | The opposite column collapses; in `alternate` the item uses one side only |
| `marker`   | An icon (`<sta-icon>`, an `<svg>`, an avatar) drawn in a larger marker | A dot                         | The dot                                                                   |
| `status`   | Status markup, when plain text isn't enough                            | the `status` attribute's text | No status element rendered                                                |

The `marker` slot sits inside `aria-hidden` content: an icon there is never read. Meaning goes in
`status` (documented; decision D).

### Parts

`sta-timeline`: `base` (the scroller), `list` (the `<ol>`), `item` (each `<li>`).

`sta-timeline-item`: `base`, `axis` (the marker's column), `marker`, `connector`, `content`,
`opposite`, `status`.

### Custom states and host selectors

| Selector                                         | When it matches                                                                                      | Use                                         |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `sta-timeline:state(stacked)`                    | Horizontal fell back to vertical, or `alternate` / `end` fell back to `start`, in a narrow container | Page styles that depend on the drawn layout |
| `sta-timeline-item:state(first)`, `:state(last)` | First / last assigned item                                                                           | The last item draws no connector            |
| `sta-timeline-item:state(opposite-side)`         | Drawn on the other side in `alternate`                                                               | Page styles                                 |

The timeline tells items their position and side through a package-internal symbol hook
(`timelineItemState`), as Tree view's `treeItemState`; each item sets its own states.

### Tokens

| Component token                                                                           | Semantic fallback                                          | Used for                                                                                     | Forced-colors value |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------- |
| `--sta-timeline-gap`                                                                      | `--sta-space-6`                                            | Space between items                                                                          | —                   |
| `--sta-timeline-axis-gap`                                                                 | `--sta-space-3`                                            | Space between the axis and the content                                                       | —                   |
| `--sta-timeline-marker-size`                                                              | `--sta-space-3`                                            | Dot diameter                                                                                 | —                   |
| `--sta-timeline-marker-icon-size`                                                         | `--sta-size-icon` + padding (`--sta-space-1`)              | Marker holding a `marker` slot                                                               | —                   |
| `--sta-timeline-marker-bg`                                                                | `--sta-color-text-subtle`; tones `--sta-color-<tone>-icon` | Marker fill (3:1 against the surface)                                                        | `CanvasText`        |
| `--sta-timeline-marker-fg`                                                                | `--sta-color-text-inverse`                                 | Icon color in a filled marker                                                                | `Canvas`            |
| `--sta-timeline-connector-color`                                                          | `--sta-color-border`                                       | The line between markers                                                                     | `CanvasText`        |
| `--sta-timeline-connector-width`                                                          | `--sta-border-width-strong`                                | Line thickness                                                                               | —                   |
| `--sta-timeline-connector-gap`                                                            | `--sta-space-1`                                            | Space between a marker and the line leaving it, so the line doesn't touch the marker         | —                   |
| `--sta-timeline-marker-offset`                                                            | half of (`1lh` − the marker's block size) (amendment V2)   | The marker's block offset from the item's first line, for a first line in a larger heading   | —                   |
| `--sta-timeline-status-fg`                                                                | `--sta-color-text`; tones `--sta-color-<tone>-fg`          | Status text (4.5:1 on `--sta-color-surface`, both themes, checked in Stage 2b)               | `CanvasText`        |
| `--sta-timeline-status-font-size` (and `-line-height`, `-font-weight`, `-letter-spacing`) | `--sta-type-label-sm-*`                                    | Status text type role (section 4)                                                            | —                   |
| `--sta-timeline-opposite-fg`                                                              | `--sta-color-text-subtle`                                  | Opposite column text                                                                         | `CanvasText`        |
| `--sta-timeline-opposite-inline-size`                                                     | `auto` (sized to its content), a keyword, not a raw value  | Width of the opposite column in `start` and `end` layouts, so dates line up                  | —                   |
| `--sta-timeline-item-min-inline-size`                                                     | `--sta-size-timeline` (amendment V1)                       | Minimum width of each horizontal item, so a long timeline scrolls instead of squeezing items | —                   |
| `--sta-timeline-min-inline-size`                                                          | `--sta-size-timeline` (new global size token, decision F)  | Minimum width as its own size container                                                      | —                   |

### Form behavior

Not form-associated: no value.

## Lifecycle and reactivity

- Shadow root: open; `slotAssignment: 'manual'` on `sta-timeline`; `delegatesFocus`: no (nothing
  of its own to focus).
- Constructor: `attachInternals()` (for custom states) and the observers; no child reads.
- `connectedCallback`: `customElements.upgrade(this)`; observe `childList`.
- `disconnectedCallback`: disconnect the `MutationObserver` and `ResizeObserver`.
- `willUpdate`: read the `sta-timeline-item` children; compute the narrow fallback from the last
  observed inline size; push position and side to each item through `timelineItemState`.
- `updated`: `slot.assign(item)` for each `<li>`'s slot; `syncScrollStop()` on `base`.
- Items added, removed, or reordered: the `MutationObserver` requests an update.

## Theming, right-to-left, and motion

- Theming surface: tokens above, then `::part()`.
- Variants: tone only (`info | success | warning | danger`), item-level. No container or size
  variants.
- Right-to-left: logical properties only; `start` / `end` follow the writing direction; a
  horizontal axis runs from the inline start (right in right-to-left). Tested in both directions.
- Reduced motion: no motion. (Animated "in progress" markers are left out: Considered and left out.)
- Forced colors: marker and connector `CanvasText`, `box-shadow: none` set directly, status text
  carries the tone.
- Narrow layout: `container-type: inline-size` on `base`; below the narrow breakpoint (decision E)
  horizontal draws vertical and `alternate` / `end` draw `start`, so content reflows at 320px
  (WCAG 1.4.10) with no horizontal scrolling.

## Browser support and progressive enhancement

- Platform features: custom elements, shadow DOM, manual slot assignment, `ElementInternals`
  custom states, container queries, `ResizeObserver`: all in the supported engines (as used by Tree
  view, Random Content, Pagination, and File Upload).
- Before definition: items show as plain blocks of content in order; the docs' `sta-defined` recipe
  hides the flash.
- Without JavaScript: the content is readable in order, but there is no list semantics (custom
  elements have none). An author who needs semantics without JavaScript writes a native `<ol>`
  (documented as the trade-off of a shadow list).

## Considered and left out

| Feature                                                   | Why not                                                                                                                                                                                      |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Utility classes on a native `<ol>` instead of a component | Decision A                                                                                                                                                                                   |
| Host-role list (Tag's model)                              | A native `<ol>` is available in the shadow root (placement rule); decision B                                                                                                                 |
| `reversed` (newest first)                                 | Nothing shows numbers, so `reversed` would change nothing visible or read; the author orders the DOM                                                                                         |
| `time` and `heading` slots                                | The author's heading and `<time>` go in the default slot (or `opposite`), in the order they want read; two more slots add API without behavior                                               |
| `current` / `aria-current`                                | A current step is Steps' job (row 59); here the in-progress item is a status ("In progress")                                                                                                 |
| Animated (pulsing) marker for in-progress items           | Endless motion needs a pause control (WCAG 2.2.2); a status word does the job                                                                                                                |
| `orientation="auto"`                                      | The narrow fallback already turns a horizontal timeline vertical when it can't fit; a third value would duplicate it                                                                         |
| Lazy loading, live announcements of new events            | Feed's job (row 27); the announcer (`staple-ui/announce`) can say "New activity" from the page                                                                                               |
| Marker labels (an icon with its own name)                 | Two places carrying meaning drift apart; `status` is the one                                                                                                                                 |
| Per-item side (`start` / `end` on an item in `alternate`) | Sides follow position, so the layout stays predictable when items are added; a page that needs uneven sides uses `start` with the `opposite` slot                                            |
| Marker fill styles (`outlined` / `filled`)                | One look keeps the tone the only marker axis; `::part(marker)` restyles it                                                                                                                   |
| A loading marker (spinner) for an in-progress item        | Looping motion with no pause control (WCAG 2.2.2); `status` says "In progress", and a `<sta-progress>` can go in the `marker` slot where motion is wanted, under its own reduced-motion rule |

## Amendments from Stage 2b (approved 2026-12-16)

Approved by Kelsey Jackson, 2026-12-16, in chat: "Approve as recommended" (`timeline.visual.md`
open items 1–2, with its assumptions).

- **V1: horizontal item width.** New token `--sta-timeline-item-min-inline-size` → `--sta-size-timeline`
  (12rem): each horizontal item is at least that wide, so a long timeline overflows into the
  scroller instead of squeezing items to their longest word.
- **V2: marker offset.** New token `--sta-timeline-marker-offset`, falling back to half of one line
  (`1lh`) minus the marker, places the marker on the item's first line; a page whose first line is a
  larger heading sets it once.
- Also adopted from the drawing (`timeline.visual.md` assumptions 5–13, no API change): columns
  shared across items with `subgrid`; a 24px axis column; horizontal `opposite` above the axis; status
  as plain text; the scroller's focus ring inside `base`; text aligned toward the axis; the opposite
  text first in the content column when stacked.

## Open questions for the reviewer

1. **Decision A: component or utility classes.** Recommendation: a component, because the
   horizontal scroller needs `scroll-region.ts` (behavior CSS can't give), and status-in-text and
   the narrow fallbacks are hard to get right by hand. Alternative: `sta-timeline` utility classes on
   a native `<ol>` (no shadow DOM, native semantics, works without JavaScript), with the scroller
   left to the author or to Scroller (row 61).
2. **Decision B: list semantics.** Recommendation: a shadow `<ol role="list">` with one `<li>` per
   item and manual slot assignment. Alternative: Tag's host-role list (`list` / `listitem` through
   `ElementInternals`), which keeps an author's `aria-labelledby` on the host working.
3. **Decision C: status text placement.** Recommendation: before the content, visible by default,
   `hide-status` to hide it visually ("Delivered. Shipped to Berlin, 3 Dec"). Alternative: after
   the content.
4. **Decision D: marker icons are decorative only.** Recommendation: yes; the `marker` slot is
   inside `aria-hidden` content and the docs say meaning goes in `status`. Alternative: a named
   marker (an icon `label` read with the item), which risks saying the status twice.
5. **Decision E: narrow breakpoint.** Recommendation: `@container sta-timeline (inline-size < 30rem)`,
   a literal as Pagination's and File Upload's (container conditions can't read custom properties).
   Alternative: per-orientation breakpoints.
6. **Decision F: new token `--sta-size-timeline`** (the minimum inline size, 12rem). Recommendation:
   add it to `tokens.css`. Alternative: reuse `--sta-size-meter` (10rem).
7. **Decision G: `variant` without `status`.** Recommendation: allowed, no warning (the heading
   often says it: "Payment failed"); the docs require the meaning in text. Alternative: warn once
   per page when a toned item has no status text.

## Spec readiness: 8/10

Every section is filled and each open question has a recommendation; the remaining **verify**
items (WebKit's list role, axe on the shadow `<ol>`) are measured in Stage 4 and don't change the
API.

## Testing outline (Stage 7 plan)

- Semantics (three engines): shadow `<ol>` has `role="list"` and `aria-label` from `label`; one
  `<li>` per item; non-item children unassigned and warned once; items added, removed, and
  reordered keep `<li>` count and order; Chromium CDP: `list` named, N `listitem` children.
- axe in every state: each layout × orientation × direction (LTR, RTL), each `variant`, with and
  without `hide-status`, `marker` slot, `opposite` slot, light and dark themes, motion at `0s`.
- Status: text present in the item's content for every tone; `hide-status` keeps it in the tree
  and visually hidden; the slot wins over the attribute.
- Unknown `variant` / `layout` / `orientation` read as default and warn once.
- Layout: computed styles for each layout; DOM order equals Tab order in `alternate` and RTL;
  narrow container (320px) draws stacked and matches `:state(stacked)`; no horizontal overflow.
- Scroll region: horizontal overflow with no focusables gives `base` `tabindex="0"` and a region
  named by `label`; adding a link removes it; widening removes it; `defaultPrevented` parity for
  arrow keys with a native scroller.
- Forced colors: marker and connector `CanvasText`; `box-shadow: none`.
- Size container: renders with width in a centered flex column.
- `host-attributes.test.ts` entry; hydration suite markup.

## Stage 3 results (2026-12-16)

- **Files:** `timeline.ts` (`StaTimeline`, `TIMELINE_ORIENTATIONS`, `TIMELINE_LAYOUTS`,
  `TIMELINE_MARKER_ALIGNMENTS` and their types), `timeline-item.ts` (`StaTimelineItem`,
  `TIMELINE_ITEM_VARIANTS`, `StaTimelineItemVariant`, and the package-internal `timelineItemState`
  hook), `timeline.styles.ts` (`styles`, `itemStyles`: display and `[hidden]` only),
  `timeline.test.ts`. Exported from `staple-ui` and as `staple-ui/timeline`; importing it registers
  both elements. New tokens in `tokens.css`: `--sta-scale-size-192` (12rem) and
  `--sta-size-timeline` (amendment V1).
- **Renders:** the timeline's `base` › `<ol part="list" role="list">` › one `<li part="item">` per
  `sta-timeline-item` child, each holding a slot the item is assigned to by script (decision B; no
  `slot` attributes; other children aren't shown). The `label` names the list (`aria-label` on the
  shadow `<ol>`). Each item renders its parts in reading order (`opposite`, then `axis`, then
  `content` with `status` first), the axis `aria-hidden`, the `status` attribute as the `status`
  slot's fallback. The timeline gives each item `:state(first)`, `:state(last)`, and, in
  `alternate`, `:state(opposite-side)` on every second item. No layout, markers, hidden-status
  rule, narrow fallback, or scroller yet (Stages 4–6).
- **Refinements to the approved text** (no API change), for the reviewer:
  - An item's `variant` starts as `undefined` (neutral) with its own converter, as Tag's does:
    neutral has no attribute value for `variantConverter()` to fall back to.
  - `status` starts as `undefined`, not `''`, so a missing attribute renders no text node.
  - The timeline's `orientation`, `layout`, and `marker-alignment` use `variantConverter()` with
    `useDefault`, so defaults write nothing and an unknown value warns once per page and
    attribute.
- **Checks:** `npm run typecheck`, `npm run build`, and `npm run lint` (ESLint and Prettier for
  these files) pass; `timeline.test.ts` passes 8 tests in Chromium, Firefox, and WebKit
  (registration and exported values, defaults with no host attributes, the list and its
  assignment, items added, removed, and reordered, the item's parts, attributes and reflection,
  unknown values, custom states); `src/internal/host-attributes.test.ts` passes with both new
  elements in the regenerated manifest.

## Stage 4 results (2026-12-16)

Semantics in place: the named list, one list item per item, the status text before the content
(read while `hide-status` hides it), no status element without status text, the decorative axis,
the warning for other children, and the horizontal scroller's Tab stop and region.

**Chromium's accessibility tree, via CDP** (`Accessibility.getFullAXTree`; `timeline.ts` bundled
with esbuild into a Playwright page with `tokens.css`; generic, ignored, and list-marker nodes
omitted; script: the session scratchpad, `timeline-ax.mjs`). The second item has `hide-status`
and an `<svg>` with a `<title>` in its `marker` slot; the third has `status` slot markup; the
fourth has no status. The horizontal timeline is 300px wide with three items:

```text
main
  list "Order 1042"
    listitem
      time "Dec 1"
      text "Done"
      heading "Ordered" level=3
      paragraph "Order 1042 placed."
    listitem
      text "In progress"
      heading "Shipped" level=3
      link "Track the package" focusable
    listitem
      strong "Expected", text " Friday"
      heading "Delivery" level=3
    listitem
      heading "No status" level=3
  region "Milestones" focusable
    list "Milestones"
      listitem: text "Done", text "Kickoff"
      listitem: text "Done", text "Beta"
      listitem: text "Launch"
```

- The marker icon is never in the tree (decision D), and an item without status has no empty
  node. Item counts and positions aren't reported by CDP (CLAUDE.md section 5): heard in Stage 9.
- The `role="list"` deviation: whether WebKit keeps the list role without it is a Stage 9 check
  (its tree can't be read here); `role="list"` stays.
- **For the reviewer:** a scrolling horizontal timeline is announced as region "Milestones" and
  then list "Milestones", the name twice, as the spec has it (the `label` names both). Stage 9
  confirms how it sounds; if it's noisy, the region could take a generic name instead (an
  amendment).

**Refinements to the approved text** (no API change):

- "No status element rendered" is the status part with `hidden` while there is no `status` text
  and no `status` slot content (read from the light DOM in `willUpdate`; `slotchange` requests an
  update), so slotted status markup is never missed on the first render.
- A scrolling horizontal timeline without `label` is still a Tab stop (keyboard access comes
  first), with no role, and logs one warning per page asking for a label. New: a warning the spec
  didn't list.
- The timeline's `MutationObserver` watches its subtree, not only its children, so a link added
  inside an item removes the scroller's Tab stop.
- Stage 4 styles hold only what the semantics need: the list's markers removed, and a horizontal
  timeline's `base` scrolling sideways with each item at least
  `--sta-timeline-item-min-inline-size` wide (amendment V1). The rest is Stage 6.

**Checks:** `timeline.test.ts` passes 22 tests in Chromium, Firefox, and WebKit. Stage 4 adds the
list's name, status order and the empty case, `hide-status` (1px, still in the tree), the hidden
axis, the children warning, and the scroller: a stop and named region only while horizontal,
overflowing, and holding nothing focusable; not a stop with a link, or once one is added; the
unlabeled warning; reached by Tab in all three engines. axe passes for a vertical timeline with
every status form, alternate without a label, an empty timeline, and a horizontal one scrolling
and with a link. `host-attributes.test.ts`, ESLint, Prettier, and `npm run typecheck` pass.

## Stage 5 results (2026-12-16)

The timeline adds no keys, so Stage 5 is tests: one or more per row of the keyboard table, all
with real key events.

| Keyboard row                                            | Tests                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tab / Shift + Tab through items' controls, in DOM order | Tab and Shift + Tab visit three items' fields in DOM order for `start`, `end`, `alternate`, horizontal, and `alternate` and horizontal in right-to-left; no Tab stop of its own while nothing scrolls; focus stays on an item's field when `layout` and `orientation` change |
| Tab (horizontal, overflowing, nothing focusable)        | Tab and Shift + Tab reach `base`; it stops being a stop when the timeline fits, turns vertical, or gains a link (Stage 4 tests)                                                                                                                                              |
| Arrow keys on the focused scroller                      | Scroll as a focused native scroller does in the same engine (Chromium and Firefox scroll; Playwright's WebKit scrolls neither, CLAUDE.md section 5); Safari is a Stage 9 check                                                                                               |

- Fields stand in for items' controls: with Safari's defaults WebKit leaves links and buttons out
  of the Tab order (CLAUDE.md section 5), but always tabs to text fields.
- The layout tests guard the rule that layouts never change the reading or Tab order (no CSS
  `order`, no reversed flex). Until Stage 6 draws `end` and `alternate`, they hold trivially; they
  become meaningful then and must keep passing.
- Focus on removal is the author's action (Focus rules); nothing to test.
- **Checks:** `timeline.test.ts` passes 32 tests in Chromium, Firefox, and WebKit, three runs in a
  row; ESLint, Prettier, and `npm run typecheck` pass.

## Stage 6 results (2026-12-16)

Styles built from `timeline.visual.md` (every value a component token over a semantic one, logical
properties only), and compared in Chromium against the Figma page's rows 01–05, light and dark.

**How it is laid out**

- The shadow `<ol>` is a grid of three named tracks, `before`, `axis`, and `after`: columns when
  vertical, rows when horizontal. Each `<li>` and each item's `base` is a subgrid along that axis,
  and the item host is `display: contents`, so markers, dates, and events line up down the list
  (visual spec, assumption 5), measured in all three engines.
- The timeline tells each item, through `timelineItemState`, the drawn orientation, which side its
  event is on, whether it is stacked, and the marker alignment; the item draws it with classes on
  its shadow `base` (internal, not API). `start`, `end`, `alternate`, horizontal, and stacked are
  one mechanism, and DOM order never changes (the Stage 5 Tab tests now cover real layouts).
- The space to the next item is padding in the event's column, not a grid gap, so the axis
  stretches through it and the connector reaches the next item. The last item has none and no
  connector.
- **Narrow fallback (decision E):** below 30rem of the root font size the timeline draws vertical
  `start`, with the opposite content above the status and event in their column, and matches
  `:state(stacked)`. The width comes from a `ResizeObserver` on a zero-height shadow sizer, not a
  container query, so the timeline, its items, and the state always agree (refinement: same
  breakpoint, measured in script). Observing the host instead made stacking resize the observed
  element inside its own callback, a `ResizeObserver` loop error (CLAUDE.md section 5, Timeline).
  Larger root text moves the breakpoint (tested at 32px: a 720px timeline stacks).

**Refinements to the approved text** (no API change):

- `sta-timeline-item`'s host is `display: contents` (as Treegrid's rows), so a page can't give the
  item host a box of its own; `::part(base)` styles the item.
- The `opposite` part is hidden while the `opposite` slot is empty, as the status is, so an empty
  column takes no space and no padding.
- A marker that holds an icon is 24px (the axis width), a dot 12px; the item knows which from its
  `marker` slot content.
- The differences from the drawing are listed in `timeline.visual.md`, section 9.

**Checks:** `timeline.test.ts` passes 50 tests in Chromium, Firefox, and WebKit, three runs in a
row. Stage 6 adds: `start`, `end`, `alternate`, and right-to-left geometry with shared columns, the
24px axis, text aligned toward the axis, and the axis and item gaps; dot and icon marker sizes,
centering, the 2px connector 4px below the marker, the 6px first-line offset, the offset token, and
centered alignment; marker, status, opposite, and connector colors and the status type; component
tokens winning; horizontal rows, overflow with 12rem items, the inset focus ring, and right-to-left;
stacking below 30rem for every layout and orientation, both ways, with larger text, and the
minimum width in a shrink-to-fit parent; contrast of every tone's marker (3:1) and status (4.5:1)
and the opposite text, on the surface and the raised surface, in both themes, with axe and the
token sheet; forced colors (CanvasText markers and lines, a Canvas icon, CanvasText text, no
shadow). Every earlier scroller test now uses a 500px box, since a 300px horizontal timeline
stacks. ESLint, Prettier, `npm run typecheck`, the build, the manifest, and
`host-attributes.test.ts` pass. The styles hold no raw values but the visually-hidden 1px (as
Input's `hide-label`).

**Found:** Playwright's WebKit scrolled the timeline's focused scroller 40px with the arrow keys
on a second try while a native focused scroller stayed at 0 (both stayed at 0 on the first try;
measured 2026-12-16), so the Stage 5 parity test asserts only where the native baseline scrolls.
Recorded in CLAUDE.md section 5 (Timeline). Safari's arrow keys are a Stage 9 check.

## Stage 7 results (2026-12-16)

`timeline.test.ts` passes 63 tests in Chromium, Firefox, and WebKit, three runs in a row. Stage 7
adds: the `status` slot winning over the attribute; `opposite` hidden until its slot has content;
the icon marker following the `marker` slot; `variant`, `status`, and `hide-status` changing live
and reflecting; `layout`, `orientation`, and `marker-alignment` reaching every item; unknown
`layout` and `marker-alignment` values; no events from code changes, added items, or resizing;
no transitions or animations on any part; items parsed in one go with the timeline; and axe with
the token sheet over seven layouts (start, end, alternate, centered, horizontal fitting and
scrolling, stacked) with every tone and status form, in both themes and both directions.
Timeline markup was added to the framework hydration suite (`framework-tests/hydration.ts` and
each app in `apps/hydrate/`): `npm run test:frameworks` passes, 130 tests in each engine, so
Timeline writes nothing on server-rendered markup in React 19 and 18, Preact, Vue, Svelte, or
Solid.

**Coverage map** (every row of the role/state and keyboard tables):

| Row                            | Tests                                                                                                                        |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `list` on the shadow `<ol>`    | "renders an ordered list…"; axe (unstyled and styled); Chromium tree (Stage 4 results)                                       |
| Accessible name of the list    | "names the list from label…"                                                                                                 |
| `listitem`, one per item       | "renders an ordered list…"; "follows items being added, removed, and reordered"; "upgrades items parsed in one go…"          |
| Item host has no role          | "starts with the approved defaults and writes no attributes…"; `host-attributes.test.ts`; hydration suite                    |
| Status text                    | "reads the status before the content…"; "hides the status visually with hide-status…"; "the status slot wins…"; live changes |
| Marker and connector hidden    | "keeps the marker and connector out of the tree…"                                                                            |
| Scroll stop                    | the four scroller tests; styled axe ("horizontal, scrolling" is a named region)                                              |
| Tab / Shift + Tab in DOM order | "Tab and Shift + Tab follow DOM order" × 6 layouts and directions; "adds no Tab stop of its own…"; focus kept across layouts |
| Tab to the scroller            | "is reached by Tab"; "Shift + Tab reaches the scroller…"                                                                     |
| Arrow keys on the scroller     | "the arrow keys scroll the focused scroller…" (parity where the native baseline scrolls)                                     |

- Forced-colors tests skip in an engine whose emulation doesn't apply (as Tag's); Windows
  Contrast themes are a Stage 9 check.
- The styled axe runs give the whole test page the theme and surface: axe measures items scrolled
  out of view inside the scroller against the page behind them (the test page's white body made
  dark-theme items read 1.19:1, a fixture artifact; in view they pass).
- Not covered automatically, left to Stage 9: Firefox's and WebKit's accessibility trees (the list
  role without markers, item counts), screen reader announcements, Safari's arrow keys, and real
  forced-colors themes.

## Stage 8 results (2026-12-17)

- `timeline.docs.md`: a hero (an order's history), usage, when to pick Feed, Table, or Breadcrumb
  instead, and an example for every state and option: tones and status, the `status` slot, the
  `opposite` slot, icons in markers, `hide-status`, the `end` and `alternate` layouts, horizontal
  (scrolling, a Tab stop), the narrow fallback, both marker alignments and the offset token for a
  larger heading, interactive content, and theming with tokens and parts. Keyboard, API for both
  elements, custom states (under "More API", since the site generates no states table),
  accessibility notes, known limits, and do and don't.
- JSDoc: `@cssstate` for `stacked`, `first`, `last`, and `opposite-side`, so the manifest lists
  them. The manifest is regenerated.
- Docs site: Timeline moves from the planned list to a built entry in the Content group (aliases,
  the semantics and keyboard rows, a preview), with Feed as an alternative both ways and Icon as a
  pairing. The drift checks pass.
- **Refinement found while checking the page:** the offset example first used a fixed `0.6rem`,
  which put the marker 3px below a `title-md` heading (whose line is shorter than body text, so
  the default offset was already right). The example now uses `headline-sm` and derives the
  offset from that heading's line-height tokens; measured centered within 0.25px in Chromium.
- **Checks:** `npm run docs:build` passes (the sync, the drift checks, the build, and the link
  check); the page, its 15 examples, the light and dark themes, the generated API tables, the
  home page's card, and Feed's link back were looked at in Chromium. ESLint, Prettier, and
  `npm run typecheck` pass.

## Screen reader results

<!-- Stage 9, CLAUDE.md 3.7. Steps and expected results written 2026-12-17 by the build agent,
which cannot run screen readers. Every "Actual" and "Result" cell is for the human tester. -->

### Test page

1. `npm install && npm run build`.
2. `demos/timeline-example.html` was generated on 2026-12-17 from the thirteen examples in
   `timeline.docs.md`, in order (script: `gen-timeline-page.py` in the session scratchpad; the
   alignment example's `<h4>` headings become `<h3>`, as each example sits under an `<h2>` here).
   Three sections were added: right-to-left (`alternate` and a scrolling horizontal timeline, in
   Arabic), a scrolling horizontal timeline with no `label`, and a native baseline, an `<ol>`
   whose items hold a date, a status, and the event. Each example has an `<h2>` ("Example:
   hero"); "Start here" and "End here" fields give Tab fixed ends; a Theme menu at the top
   switches light and dark.
3. Automated pre-pass on that page, 2026-12-17 (Playwright, 1280×900): axe reports nothing in
   Chromium, Firefox, or WebKit, in light or dark; the only console message is the intended
   warning for the unlabeled scroller; every timeline has its items, "Narrow" is stacked, and
   "Season", the Arabic horizontal timeline, and the unlabeled one are Tab stops. Found and fixed
   on the way: the docs' icons example used `rocket`, which isn't a built-in icon (now `play`
   and `more`).
4. `python3 -m http.server 8000` from the repository root; open
   `http://localhost:8000/demos/timeline-example.html` (on iOS, the computer's LAN address).

### How to read "Expected"

"Must convey" lists what the screen reader has to communicate; record exactly what is spoken. A
row passes when the name, role, item count, and reading order are conveyed. Extra or wrong
includes:

- **no list, or no item count** (WebKit drops a list's role when its markers are removed; the
  shadow `<ol>` has `role="list"` to keep it: the Deviations row this checks)
- the item count off by one, or items read as one run of text
- anything read for a marker, the line, or an icon in a marker ("image", "check", "play")
- a tone read as a color ("green")
- an item read out of markup order: in every layout the order is the `opposite` content (the
  date), then the status, then the event
- a status hidden with `hide-status` not read
- for a scrolling horizontal timeline: the name read twice ("Season, region, Season, list") is
  expected; record whether it sounds noisy (Stage 4 results, "For the reviewer")

### Scenarios (same for every pairing)

| #   | Element (example)                                     | Must convey                                                                                                                                                                                            |
| --- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| S1  | "hero": browse into the timeline from its heading     | "Order 1042", list, **4 items**; first item "Dec 1", "Done", "Ordered", "Payment received." in that order. Record the count and how items are separated                                                |
| S2  | "hero": Tab to the link in item 3                     | "Track the package", link (and, if the reader says so, in list "Order 1042")                                                                                                                           |
| S3  | "tones": browse it                                    | "Deploy 381", list, 6 items; each status word ("Passed", "Passed with warnings", "Failed", "Waiting", "Skipped") before its step. No color words, nothing for the markers                              |
| S4  | "status-slot": browse it                              | "Approved 09:14" before "Harbour master approved the request."; "Due 12 December" before "Arrival at pontoon C."                                                                                       |
| S5  | "opposite": browse it                                 | Each date first: "Today, 14:02", then the event (no status); "Yesterday, 22:40", "Blocked", then the event                                                                                             |
| S6  | "icons": browse it                                    | "Project milestones", list, 3 items; "October", "Done", "Research and interviews"; **no icon read**                                                                                                    |
| S7  | "hide-status": browse it                              | "Done" and "Failed" read, though not shown, before each item; no icon read                                                                                                                             |
| S8  | "layouts": browse both timelines                      | "Layout end": "09:00", "Done", "Check in". "Layout alternate", 3 items: item 2 (drawn on the other side) still "2025", "Done", "Shore power on every berth". Order never follows the drawing           |
| S9  | "horizontal": Tab to it; arrow keys; then browse it   | Tab lands on "Season", region (focusable); Right and Left Arrow scroll it (look); browsing: region "Season", list "Season", 5 items, each date, status, event                                          |
| S10 | "narrow": browse it                                   | "Narrow", list, 2 items; "Dec 1", "Done", "Ordered" (the same order as wide)                                                                                                                           |
| S11 | "alignment": browse both                              | "Centered markers", 2 items; "Larger headings", 2 items, each with a heading level 3 ("Spring", "Summer") and its text                                                                                 |
| S12 | "interactive": Tab through it                         | "Grace Hopper", link; "Harbour office replied", button, collapsed; "Reopen", button; in that order. Enter on the disclosure expands it ("expanded")                                                    |
| S13 | "theming-tokens" and "theming-parts": browse them     | "Themed", 3 items; "Square markers", 3 items; nothing read differs from other timelines                                                                                                                |
| S14 | Example "rtl": browse both; Tab to the horizontal one | List "سجل الطلب", 3 items, each date, status, event (Arabic voice if installed); the horizontal one a region and list "الموسم", 5 items                                                                |
| S15 | Extra, no label: Tab to it; browse it                 | A Tab stop with no name and no region role; record exactly what is said (expected: little more than the first item, or "list, 5 items")                                                                |
| S16 | Baseline, native `<ol>`: browse it                    | Record exactly what is said. S1 and S10 should convey the same things (name, list, count, date, status, event)                                                                                         |
| S17 | Tab from "Start here" to "End here" (after a reload)  | 7 stops: "Track the package", "Season", "Grace Hopper", the disclosure, "Reopen", the Arabic timeline, the unlabeled one (Chromium and Firefox, **measured**). Safari's defaults: only the 3 timelines |
| S18 | Elements list / rotor                                 | The named lists ("Order 1042", "Deploy 381", …) in the lists view; "Season" and "الموسم" among landmarks or regions, if the reader lists regions                                                       |

### NVDA + Firefox (Windows)

Steps: start NVDA; open the test page in Firefox. In browse mode, `H` moves to each example's
heading, `L` to the next list, `I` to the next list item, `Down Arrow` reads on. `Tab` moves
between focusable elements; `Insert` is the NVDA key.

| #   | Steps                                                                    | Actual announcement | Result |
| --- | ------------------------------------------------------------------------ | ------------------- | ------ |
| S1  | `H` to "Example: hero"; `L` into the list; `Down Arrow` through item 1   |                     |        |
| S2  | `Tab` to "Track the package"                                             |                     |        |
| S3  | `H` to "Example: tones"; `Down Arrow` through                            |                     |        |
| S4  | `H` to "Example: status-slot"; `Down Arrow` through                      |                     |        |
| S5  | `H` to "Example: opposite"; `Down Arrow` through                         |                     |        |
| S6  | `H` to "Example: icons"; `Down Arrow` through                            |                     |        |
| S7  | `H` to "Example: hide-status"; `Down Arrow` through                      |                     |        |
| S8  | `H` to "Example: layouts"; `Down Arrow` through both                     |                     |        |
| S9  | `Tab` to "Season"; `Right Arrow` ×3, `Left Arrow`; `Escape`, then browse |                     |        |
| S10 | `H` to "Example: narrow"; `Down Arrow` through                           |                     |        |
| S11 | `H` to "Example: alignment"; `Down Arrow` through                        |                     |        |
| S12 | `H` to "Example: interactive"; `Tab` through; `Enter` on the disclosure  |                     |        |
| S13 | `H` to "Example: theming-tokens", then "theming-parts"; `Down Arrow`     |                     |        |
| S14 | `H` to "Example: rtl"; `Down Arrow` through; `Tab`                       |                     |        |
| S15 | `H` to "Extra: …no label"; `Tab`; `Escape`, then `Down Arrow`            |                     |        |
| S16 | `H` to "Baseline"; `Down Arrow` through                                  |                     |        |
| S17 | Reload; click "Start here"; `Tab` repeatedly to "End here"               |                     |        |
| S18 | `Insert+F7`: "Lists" (if offered), then "Landmarks"                      |                     |        |

Versions tested: NVDA \_\_\_, Firefox \_\_\_, Windows \_\_\_

### VoiceOver + Safari (macOS)

Steps: turn on VoiceOver (`Cmd+F5`); open the test page in Safari. Turn on Safari's "Press Tab to
highlight each item on a webpage" (Settings, Advanced), so links and buttons are Tab stops as in
the other browsers (CLAUDE.md section 5, Button row); record S17 with it off as well. `VO` =
`Control+Option`; `VO+Command+H` moves to the next heading, `VO+Command+X` to the next list,
`VO+Right Arrow` reads on, `VO+Space` activates.

| #   | Steps                                                                       | Actual announcement | Result |
| --- | --------------------------------------------------------------------------- | ------------------- | ------ |
| S1  | `VO+Command+H` to "Example: hero"; `VO+Right Arrow` into and through item 1 |                     |        |
| S2  | `Tab` to "Track the package"                                                |                     |        |
| S3  | Heading "Example: tones"; `VO+Right Arrow` through                          |                     |        |
| S4  | Heading "Example: status-slot"; `VO+Right Arrow` through                    |                     |        |
| S5  | Heading "Example: opposite"; `VO+Right Arrow` through                       |                     |        |
| S6  | Heading "Example: icons"; `VO+Right Arrow` through                          |                     |        |
| S7  | Heading "Example: hide-status"; `VO+Right Arrow` through                    |                     |        |
| S8  | Heading "Example: layouts"; `VO+Right Arrow` through both                   |                     |        |
| S9  | `Tab` to "Season"; `Right Arrow` ×3, `Left Arrow`; then `VO+Right Arrow`    |                     |        |
| S10 | Heading "Example: narrow"; `VO+Right Arrow` through                         |                     |        |
| S11 | Heading "Example: alignment"; `VO+Right Arrow` through                      |                     |        |
| S12 | Heading "Example: interactive"; `Tab` through; `VO+Space` on the disclosure |                     |        |
| S13 | Headings "theming-tokens" and "theming-parts"; `VO+Right Arrow` through     |                     |        |
| S14 | Heading "Example: rtl"; `VO+Right Arrow` through; `Tab`                     |                     |        |
| S15 | Heading "Extra: …no label"; `Tab`; `VO+Right Arrow`                         |                     |        |
| S16 | Heading "Baseline"; `VO+Right Arrow` through                                |                     |        |
| S17 | Reload; click "Start here"; `Tab` to "End here" (setting on, then off)      |                     |        |
| S18 | `VO+U`: "Lists" (if offered), then "Landmarks"                              |                     |        |

Versions tested: macOS \_\_\_, Safari \_\_\_

### VoiceOver + Safari (iOS)

Steps: turn on VoiceOver (Settings, Accessibility, VoiceOver); open the test page in Safari. Swipe
right / left moves between items; double-tap activates; the rotor (two-finger twist) offers
Headings, Lists, and Links. There is no Tab: S2 is "swipe to the link", S17 is "n/a", and S9 is
three-finger swipe left / right to scroll, if VoiceOver offers it.

| #   | Steps                                                                    | Actual announcement | Result |
| --- | ------------------------------------------------------------------------ | ------------------- | ------ |
| S1  | Rotor to Headings, "Example: hero"; swipe right through item 1           |                     |        |
| S2  | Swipe to "Track the package"                                             |                     |        |
| S3  | Heading "Example: tones"; swipe right through                            |                     |        |
| S4  | Heading "Example: status-slot"; swipe right through                      |                     |        |
| S5  | Heading "Example: opposite"; swipe right through                         |                     |        |
| S6  | Heading "Example: icons"; swipe right through                            |                     |        |
| S7  | Heading "Example: hide-status"; swipe right through                      |                     |        |
| S8  | Heading "Example: layouts"; swipe right through both                     |                     |        |
| S9  | Heading "Example: horizontal"; swipe right through; three-finger swipe   |                     |        |
| S10 | Heading "Example: narrow"; swipe right through                           |                     |        |
| S11 | Heading "Example: alignment"; swipe right through                        |                     |        |
| S12 | Heading "Example: interactive"; swipe through; double-tap the disclosure |                     |        |
| S13 | Headings "theming-tokens" and "theming-parts"; swipe right through       |                     |        |
| S14 | Heading "Example: rtl"; swipe right through                              |                     |        |
| S15 | Heading "Extra: …no label"; swipe right through                          |                     |        |
| S16 | Heading "Baseline"; swipe right through                                  |                     |        |
| S17 | n/a (no Tab)                                                             |                     |        |
| S18 | Rotor: Lists, then Landmarks                                             |                     |        |

Versions tested: iOS \_\_\_, device \_\_\_

## Cross-browser results

<!-- Stage 9 manual pass. Pass / fail / defect link, with notes. Same test page as above. Record
each browser's version under the table. -->

| Check             | How to check                                                                                                                                                                                                        | Chrome | Edge | Firefox | Safari (macOS) | Safari (iOS) |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---- | ------- | -------------- | ------------ |
| Rendering         | Every example, light and dark (Theme menu): dots on one line down the list, the line stopping at the last marker, dates in a column, status words in each tone's color; icon markers larger, icons centered         |        |      |         |                |              |
| Layouts           | "layouts": `end` has the line at the right with text aligned toward it; `alternate` has the line in the middle, items switching sides, dates across from each item                                                  |        |      |         |                |              |
| Marker alignment  | "alignment": centered markers sit mid-item; in "Larger headings" each marker is level with its heading's line                                                                                                       |        |      |         |                |              |
| Horizontal scroll | "horizontal": the line runs across with items below; the timeline scrolls sideways (trackpad, touch); Tab to it shows a focus ring inside its edge; Left and Right Arrow scroll it (Safari: the check Stage 6 left) |        |      |         |                |              |
| Tab order         | S17: 7 stops in markup order, none of them in a timeline that holds a link; Safari with default settings: only the 3 scrolling timelines                                                                            |        |      |         |                |              |
| Narrow / reflow   | "narrow" is one column with the date above the status; narrow the window to 320 CSS px, and separately zoom to 200%: every timeline becomes one column ("horizontal" too), and nothing scrolls sideways             |        |      |         |                |              |
| Right-to-left     | "rtl": `alternate` mirrored (first item on the left of the line); the horizontal timeline runs from the right, starts scrolled to the right                                                                         |        |      |         |                |              |
| Forced colors     | Windows: Settings, Accessibility, Contrast themes, pick one. Markers and line in the text color, icons in the background color inside them, status words readable, the scroller's focus ring shown. Others: "n/a"   |        |      |         |                |              |
| Find in page      | Find "pontoon": matches in items are found and highlighted, including in a scrolled-away horizontal item ("Season": find "Hull")                                                                                    |        |      |         |                |              |

Versions tested: Chrome \_\_\_, Edge \_\_\_, Firefox \_\_\_, Safari (macOS) \_\_\_, Safari (iOS)
\_\_\_

Defects and workarounds: <list, or "none">
