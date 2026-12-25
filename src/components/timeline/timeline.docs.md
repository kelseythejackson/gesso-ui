# Timeline

`<sta-timeline>` shows dated events in order: an order's history, the activity on a record, a
project's milestones, release notes. Each `<sta-timeline-item>` is drawn as a marker on a line, with
an optional status word and your content. Screen readers hear an ordered list ("Order 1042, list,
4 items"), and each item's status is text, so its meaning never depends on color alone.

The axis can run down the start or end of the page, down the middle with items on alternating
sides, or across the page. In a narrow space every layout becomes one column.

Specification and design decisions: [`timeline.spec.md`](./timeline.spec.md). Visual
specification: [`timeline.visual.md`](./timeline.visual.md).

```html
<!-- example: hero -->
<section
  class="sta-stack sta-gap--4 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="sta-stack sta-gap--1">
    <h3 id="hero-order">Order 1042</h3>
    <span class="sta-fg--subtle sta-text--sm">Sea Otter fenders, 4 items</span>
  </div>
  <sta-timeline label="Order 1042">
    <sta-timeline-item variant="success" status="Done">
      <time slot="opposite" datetime="2026-12-01">Dec 1</time>
      <strong>Ordered</strong>
      <p>Payment received.</p>
    </sta-timeline-item>
    <sta-timeline-item variant="success" status="Done">
      <time slot="opposite" datetime="2026-12-02">Dec 2</time>
      <strong>Packed</strong>
      <p>At the harbour warehouse.</p>
    </sta-timeline-item>
    <sta-timeline-item variant="info" status="In progress">
      <time slot="opposite" datetime="2026-12-03">Dec 3</time>
      <strong>Shipped</strong>
      <p><a href="#hero-order">Track the package</a></p>
    </sta-timeline-item>
    <sta-timeline-item status="Expected">
      <time slot="opposite" datetime="2026-12-05">Dec 5</time>
      <strong>Delivered</strong>
    </sta-timeline-item>
  </sta-timeline>
</section>
```

## Usage

With a bundler:

```js
import 'staple-ui/timeline'; // registers <sta-timeline> and <sta-timeline-item>
```

```html
<sta-timeline label="Release history">
  <sta-timeline-item status="Released">
    <time slot="opposite" datetime="2026-12-10">Dec 10</time>
    Version 2.1: dark theme
  </sta-timeline-item>
  <sta-timeline-item status="Released">
    <time slot="opposite" datetime="2026-11-02">Nov 2</time>
    Version 2.0
  </sta-timeline-item>
</sta-timeline>
```

Items are read in the order you write them, whatever the layout: put them in the order you want
heard, oldest first for a history, newest first for an activity log. A timeline's only children are
`<sta-timeline-item>`s; anything else isn't shown, and logs a warning.

Name a timeline with `label` when a page has more than one, so each list is told apart. `label` also
names a horizontal timeline that scrolls (below).

### Timeline or something else?

- **Timeline** for events that happened, or are planned, each with a date and a status.
- **[Feed](/components/feed/)** for a long stream of articles that loads more as people read.
- **[Table](/components/table/)** for events people compare or sort by column.
- **[Breadcrumb](/components/breadcrumb/)** for where a page sits in a site, not when something
  happened.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Status and tones

`status` is a word or two read before each item's content: "Done", "Failed", "In progress".
`variant` colors the marker and the status text with a tone: `info`, `success`, `warning`, or
`danger`; with no `variant` the item is neutral. The tone is color only, so the status word must say
what it means: colors aren't read aloud and are lost in forced colors.

```html
<!-- example: tones -->
<sta-timeline label="Deploy 381" class="sta-width--full">
  <sta-timeline-item variant="success" status="Passed">Build</sta-timeline-item>
  <sta-timeline-item variant="success" status="Passed">Unit tests</sta-timeline-item>
  <sta-timeline-item variant="warning" status="Passed with warnings"
    >Accessibility checks</sta-timeline-item
  >
  <sta-timeline-item variant="danger" status="Failed">Deploy to staging</sta-timeline-item>
  <sta-timeline-item variant="info" status="Waiting">Deploy to production</sta-timeline-item>
  <sta-timeline-item status="Skipped">Notify the team</sta-timeline-item>
</sta-timeline>
```

For markup in the status (a strong word, a time), use the `status` slot instead; it wins over the
attribute.

```html
<!-- example: status-slot -->
<sta-timeline label="Berth request 2041" class="sta-width--full">
  <sta-timeline-item variant="success">
    <span slot="status">Approved <time datetime="2026-12-02T09:14">09:14</time></span>
    Harbour master approved the request.
  </sta-timeline-item>
  <sta-timeline-item variant="info">
    <span slot="status"><strong>Due</strong> 12 December</span>
    Arrival at pontoon C.
  </sta-timeline-item>
</sta-timeline>
```

An item with no status has none: nothing is shown or read before its content.

### Dates across the axis

The `opposite` slot puts content on the other side of the axis, usually the item's `<time>`. It is
read first, then the status, then the content. In the default layout the dates form a column whose
width is the widest date's; set `--sta-timeline-opposite-inline-size` to fix it.

```html
<!-- example: opposite -->
<sta-timeline label="Account activity" class="sta-width--full">
  <sta-timeline-item>
    <time slot="opposite" datetime="2026-12-16T14:02">Today, 14:02</time>
    <strong>Sam Rivera</strong> changed the billing address.
  </sta-timeline-item>
  <sta-timeline-item variant="warning" status="Blocked">
    <time slot="opposite" datetime="2026-12-15T22:40">Yesterday, 22:40</time>
    A sign-in from a new device was blocked.
  </sta-timeline-item>
  <sta-timeline-item>
    <time slot="opposite" datetime="2026-12-09">Dec 9</time>
    <strong>Ada Moreno</strong> joined the account.
  </sta-timeline-item>
</sta-timeline>
```

### Icons in the markers

An icon in the `marker` slot draws a larger marker with the icon inside. The marker is decorative,
so the icon is never read: the status word carries the meaning, and the icon only shows it.

```html
<!-- example: icons -->
<sta-timeline label="Project milestones" class="sta-width--full">
  <sta-timeline-item variant="success" status="Done">
    <sta-icon slot="marker" name="check"></sta-icon>
    <time slot="opposite" datetime="2026-10">October</time>
    Research and interviews
  </sta-timeline-item>
  <sta-timeline-item variant="info" status="In progress">
    <sta-icon slot="marker" name="play"></sta-icon>
    <time slot="opposite" datetime="2026-12">December</time>
    Beta with ten harbours
  </sta-timeline-item>
  <sta-timeline-item status="Planned">
    <sta-icon slot="marker" name="more"></sta-icon>
    <time slot="opposite" datetime="2027-03">March</time>
    Public launch
  </sta-timeline-item>
</sta-timeline>
```

### Hiding the status text

`hide-status` hides the status word from view and keeps it for screen readers. Use it only when
something else on screen shows the same thing without color: an icon's shape, or words in the
content. A hidden status with a colored dot alone is color alone (WCAG 1.4.1).

```html
<!-- example: hide-status -->
<sta-timeline label="Checklist" class="sta-width--full">
  <sta-timeline-item variant="success" status="Done" hide-status>
    <sta-icon slot="marker" name="check"></sta-icon>
    Lines and fenders checked
  </sta-timeline-item>
  <sta-timeline-item variant="danger" status="Failed" hide-status>
    <sta-icon slot="marker" name="close"></sta-icon>
    Bilge pump test: the pump didn't start
  </sta-timeline-item>
</sta-timeline>
```

### Layouts

`layout` places the axis of a vertical timeline: `start` (the default) at the inline start, `end`
at the inline end, or `alternate` down the middle, with items on alternating sides. With
`alternate`, the `opposite` content sits across from each item. Every layout keeps the reading and
Tab order of your markup, and mirrors in right-to-left.

```html
<!-- example: layouts -->
<div class="sta-stack sta-gap--6 sta-width--full">
  <sta-timeline layout="end" label="Layout end">
    <sta-timeline-item status="Done"><time slot="opposite">09:00</time>Check in</sta-timeline-item>
    <sta-timeline-item status="Next"
      ><time slot="opposite">10:30</time>Safety briefing</sta-timeline-item
    >
  </sta-timeline>
  <sta-timeline layout="alternate" label="Layout alternate">
    <sta-timeline-item variant="success" status="Done">
      <time slot="opposite" datetime="2024">2024</time>
      First pontoon opened
    </sta-timeline-item>
    <sta-timeline-item variant="success" status="Done">
      <time slot="opposite" datetime="2025">2025</time>
      Shore power on every berth
    </sta-timeline-item>
    <sta-timeline-item variant="info" status="In progress">
      <time slot="opposite" datetime="2026">2026</time>
      New harbour office
    </sta-timeline-item>
  </sta-timeline>
</div>
```

### Horizontal

`orientation="horizontal"` runs the axis across, with each item below it. Each item is at least
12rem wide (`--sta-timeline-item-min-inline-size`); when they don't fit, the timeline scrolls
sideways. If the items hold no link or control, the scrolling timeline becomes a Tab stop, so
keyboard users can scroll it with the arrow keys; give it a `label`, which names it. It stops being
a Tab stop once everything fits.

```html
<!-- example: horizontal -->
<sta-timeline orientation="horizontal" label="Season" class="sta-width--full">
  <sta-timeline-item variant="success" status="Done">
    <time slot="opposite" datetime="2026-03">March</time>
    Boats back in the water
  </sta-timeline-item>
  <sta-timeline-item variant="success" status="Done">
    <time slot="opposite" datetime="2026-06">June</time>
    Summer regatta
  </sta-timeline-item>
  <sta-timeline-item variant="info" status="Now">
    <time slot="opposite" datetime="2026-12">December</time>
    Winter storage
  </sta-timeline-item>
  <sta-timeline-item status="Planned">
    <time slot="opposite" datetime="2027-02">February</time>
    Hull cleaning
  </sta-timeline-item>
  <sta-timeline-item status="Planned">
    <time slot="opposite" datetime="2027-03">March</time>
    Launch day
  </sta-timeline-item>
</sta-timeline>
```

### Narrow spaces

Below 30rem wide (more with larger text), every timeline draws as one column with the axis at the
start, and the `opposite` content moves above the status: a horizontal timeline turns vertical, and
`end` and `alternate` draw as `start`. Nothing scrolls sideways at 320px. The timeline matches
`:state(stacked)` while it does this, for page styles that depend on it.

```html
<!-- example: narrow -->
<section
  class="sta-border sta-rounded--md"
  style="inline-size: 18rem; max-inline-size: 100%; padding: 1rem"
>
  <sta-timeline layout="alternate" label="Narrow">
    <sta-timeline-item variant="success" status="Done">
      <time slot="opposite">Dec 1</time>
      Ordered
    </sta-timeline-item>
    <sta-timeline-item variant="info" status="In progress">
      <time slot="opposite">Dec 3</time>
      Shipped
    </sta-timeline-item>
  </sta-timeline>
</section>
```

### Marker alignment

Markers sit level with each item's first line. `marker-alignment="center"` centers them on the
item instead, for short items of one or two lines. When an item starts with a larger heading, keep
`start` and set `--sta-timeline-marker-offset` to half of the heading's line height minus the
marker, which puts the marker on that heading's line.

```html
<!-- example: alignment -->
<style>
  /* Half of (the heading's line height minus the 12px marker): the marker sits on that line. */
  .headline-timeline {
    --heading-line: calc(
      var(--sta-type-headline-sm-font-size) * var(--sta-type-headline-sm-line-height)
    );
    --sta-timeline-marker-offset: calc((var(--heading-line) - var(--sta-space-3)) / 2);
  }
</style>
<div class="sta-stack sta-gap--6 sta-width--full">
  <sta-timeline marker-alignment="center" label="Centered markers">
    <sta-timeline-item status="Done">Two short lines<br />of text</sta-timeline-item>
    <sta-timeline-item status="Next">One line</sta-timeline-item>
  </sta-timeline>
  <sta-timeline class="headline-timeline" label="Larger headings">
    <sta-timeline-item>
      <h4 class="sta-type--headline-sm">Spring</h4>
      Haul-out and repairs.
    </sta-timeline-item>
    <sta-timeline-item>
      <h4 class="sta-type--headline-sm">Summer</h4>
      Regattas every weekend.
    </sta-timeline-item>
  </sta-timeline>
</div>
```

### Interactive content

Items hold your own links, buttons, and disclosures, which keep their own keys and focus. The
timeline adds no keys: Tab moves through them in the order they're written.

```html
<!-- example: interactive -->
<sta-timeline label="Support ticket 77" class="sta-width--full">
  <sta-timeline-item status="Opened">
    <time slot="opposite" datetime="2026-12-14">Dec 14</time>
    <a href="#">Grace Hopper</a> reported a broken gate code.
  </sta-timeline-item>
  <sta-timeline-item variant="info" status="Replied">
    <time slot="opposite" datetime="2026-12-15">Dec 15</time>
    <sta-disclosure>
      <span slot="summary">Harbour office replied</span>
      The code was reset. The new one is on the noticeboard.
    </sta-disclosure>
  </sta-timeline-item>
  <sta-timeline-item variant="success" status="Closed">
    <time slot="opposite" datetime="2026-12-16">Dec 16</time>
    <sta-button size="s">Reopen</sta-button>
  </sta-timeline-item>
</sta-timeline>
```

### Theming with tokens

Every color, size, and gap is a token. Set them on a timeline, or on one item to change only it.
Tokens set on an item win over its tone.

```html
<!-- example: theming-tokens -->
<style>
  .roomy-timeline {
    --sta-timeline-gap: var(--sta-space-8);
    --sta-timeline-axis-gap: var(--sta-space-4);
    --sta-timeline-marker-size: var(--sta-space-4);
    --sta-timeline-connector-color: var(--sta-color-text-subtle);
    --sta-timeline-opposite-inline-size: 6rem;
  }
  .brand-item {
    --sta-timeline-marker-bg: var(--sta-color-action-bg);
    --sta-timeline-status-fg: var(--sta-color-link);
  }
</style>
<sta-timeline class="roomy-timeline sta-width--full" label="Themed">
  <sta-timeline-item status="Done"
    ><time slot="opposite">Mon</time>Roomier spacing</sta-timeline-item
  >
  <sta-timeline-item status="Featured" class="brand-item">
    <time slot="opposite">Tue</time>
    Brand colors on one item
  </sta-timeline-item>
  <sta-timeline-item status="Next"
    ><time slot="opposite">Wed</time>A stronger line</sta-timeline-item
  >
</sta-timeline>
```

Check contrast when you change colors: status text 4.5:1 against the background, markers 3:1.

### Theming with parts

`::part()` reaches what tokens don't: here, square markers and a dashed line.

```html
<!-- example: theming-parts -->
<style>
  .square-markers sta-timeline-item::part(marker) {
    border-radius: var(--sta-radius-sm);
  }
  .square-markers sta-timeline-item::part(connector) {
    background: repeating-linear-gradient(
      to bottom,
      var(--sta-color-border) 0 var(--sta-space-1),
      transparent var(--sta-space-1) var(--sta-space-2)
    );
  }
</style>
<sta-timeline class="square-markers sta-width--full" label="Square markers">
  <sta-timeline-item status="Done">Draft</sta-timeline-item>
  <sta-timeline-item status="Done">Review</sta-timeline-item>
  <sta-timeline-item status="Next">Publish</sta-timeline-item>
</sta-timeline>
```

## Keyboard

The timeline adds no keys. Links and controls inside items keep their own.

| Key                       | Action                                                                    |
| ------------------------- | ------------------------------------------------------------------------- |
| Tab / Shift + Tab         | Through the links and controls in the items, in the order they're written |
| Tab (scrolling, no links) | Stops on a horizontal timeline that scrolls and holds nothing focusable   |
| Arrow keys                | On that stop: scroll the timeline, as on any scrolling area               |

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

| Property          | Attribute          | Type                              | Default      | Description                                                                      |
| ----------------- | ------------------ | --------------------------------- | ------------ | -------------------------------------------------------------------------------- |
| `label`           | `label`            | `string`                          | none         | The list's name, not shown; also names the scrolling area while it's a Tab stop. |
| `orientation`     | `orientation`      | `'vertical' \| 'horizontal'`      | `'vertical'` | The axis direction. Drawn vertical below 30rem. Reflects.                        |
| `layout`          | `layout`           | `'start' \| 'end' \| 'alternate'` | `'start'`    | Vertical only: where the axis sits. Drawn as `start` below 30rem. Reflects.      |
| `markerAlignment` | `marker-alignment` | `'start' \| 'center'`             | `'start'`    | Markers on each item's first line, or centered on the item. Reflects.            |

No methods or events. Slot: default (`<sta-timeline-item>` elements). Parts: `base` (the scrolling
area), `list`, `item`. Custom state: `:state(stacked)`.

## API: sta-timeline-item

| Property     | Attribute     | Type                                           | Default | Description                                                    |
| ------------ | ------------- | ---------------------------------------------- | ------- | -------------------------------------------------------------- |
| `variant`    | `variant`     | `'info' \| 'success' \| 'warning' \| 'danger'` | none    | Tone of the marker and status text; none is neutral. Reflects. |
| `status`     | `status`      | `string`                                       | none    | Status text, read before the content.                          |
| `hideStatus` | `hide-status` | `boolean`                                      | `false` | Hides the status text from view; screen readers still read it. |

Slots: default (the event), `opposite` (across the axis, usually a `<time>`), `marker` (an icon,
never read), `status` (status markup; wins over the attribute). Parts: `base`, `axis`, `marker`,
`connector`, `opposite`, `content`, `status`. Custom states: `:state(first)`, `:state(last)`,
`:state(opposite-side)`.

## More API

### Custom states

For page styles that depend on how a timeline is drawn:

| Selector                                 | Matches                                                                 |
| ---------------------------------------- | ----------------------------------------------------------------------- |
| `sta-timeline:state(stacked)`            | Drawn as one column because it's narrower than 30rem                    |
| `sta-timeline-item:state(first)`         | The first item                                                          |
| `sta-timeline-item:state(last)`          | The last item, which draws no line after its marker                     |
| `sta-timeline-item:state(opposite-side)` | An item drawn on the other side of the axis, in an `alternate` timeline |

## Accessibility notes

- **An ordered list:** the timeline is a list ("Release history, list, 3 items") and each item a
  list item, so people hear how many events there are and where they are.
- **Reading order** is your markup's order in every layout: the `opposite` content, then the
  status, then the event. Alternating sides and right-to-left change where an item is drawn, never
  its order.
- **Status in words:** each item's tone has a status word, read before its content. Markers,
  icons in markers, and the line are decorative and never read.
- **Name the list** with `label` when a page has more than one timeline.
- **A scrolling horizontal timeline** with nothing focusable in it is a Tab stop named by `label`,
  so it can be scrolled from the keyboard in every browser, Safari included. It stops being one
  when everything fits, when it turns vertical, or when an item gains a link.
- **Reflow:** below 30rem every layout becomes one column, so nothing scrolls sideways at 320px.
- **Forced colors:** markers and the line use the system text color, and the status word still
  says what the tone meant.
- **Motion:** none.

## Known limits

- **No list without JavaScript:** before the script runs, items show as plain blocks in order, but
  aren't a list. Hide them until they're defined with the `sta-defined` utility, or write a native
  `<ol>` where the list must work without JavaScript.
- **No current item:** for where someone is in a process they're working through (a checkout, a
  form in steps), use Steps when it's built; here, say "In progress" in the status.
- **No sorting or loading more:** items are shown in the order written. For a stream that loads as
  people read, use [Feed](/components/feed/).
- **Item hosts have no box:** `<sta-timeline-item>` draws through its parts, so style it with
  tokens or `::part(base)`, not the element itself.

## Do and don't

- **Do** give every item with a tone a status word that says what the tone means.
- **Do** put each date in a `<time datetime>`, usually in the `opposite` slot.
- **Do** write items in the order they should be read.
- **Do** give a horizontal timeline a `label`.
- **Don't** use `hide-status` unless something else visible, such as an icon's shape, shows the
  status without color.
- **Don't** put meaning in a marker icon alone: it isn't read.
- **Don't** use a timeline for steps someone is working through: that's Steps' job.
