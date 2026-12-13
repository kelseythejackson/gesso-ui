# Popover

`<gs-popover>` is a panel of content and controls that opens next to the button that shows
it, above the page: filter options, a share panel, an explanation behind a "What's this?" button.
It isn't modal. The rest of the page stays usable, and the panel closes when the user presses
Escape, presses outside it, or moves focus away. Focus moves into the panel when it opens and
back to the button when it closes.

The popover attaches itself to its trigger with `for`, so any button works as the trigger: a
`<gs-button>` or a plain `<button>`. The popover keeps the trigger's `aria-expanded` up to
date.

Specification and design decisions: [`popover.spec.md`](./popover.spec.md). Visual
specification: [`popover.visual.md`](./popover.visual.md).

```html
<!-- example: hero -->
<section class="gs-stack gs-gap--3 gs-width--full">
  <div class="gs-split gs-align--center">
    <strong>24 berths</strong>
    <div class="gs-cluster gs-gap--2">
      <gs-menu-button>
        <span slot="button">Sort: Price</span>
        <gs-menu-item type="radio" checked>Price</gs-menu-item>
        <gs-menu-item type="radio">Length</gs-menu-item>
      </gs-menu-button>
      <gs-button id="hero-filters">Filters</gs-button>
      <gs-popover for="hero-filters">
        <h3 slot="heading" style="margin: 0">Filter results</h3>
        <div class="gs-stack gs-gap--2">
          <gs-checkbox checked>In stock</gs-checkbox>
          <gs-checkbox>On sale</gs-checkbox>
          <gs-checkbox>Free delivery</gs-checkbox>
        </div>
      </gs-popover>
    </div>
  </div>
  <ul class="gs-reset-list gs-stack gs-gap--2">
    <li class="gs-split gs-border gs-rounded--md" style="padding: 0.75rem 1rem">
      <strong>Berth B12</strong><span class="gs-fg--subtle">$120 a night</span>
    </li>
    <li class="gs-split gs-border gs-rounded--md" style="padding: 0.75rem 1rem">
      <strong>Berth A7</strong><span class="gs-fg--subtle">$210 a night</span>
    </li>
    <li class="gs-split gs-border gs-rounded--md" style="padding: 0.75rem 1rem">
      <strong>Berth C3</strong><span class="gs-fg--subtle">$100 a night</span>
    </li>
  </ul>
</section>
```

## Usage

With a bundler:

```js
import 'gesso-ui/popover'; // registers <gs-popover>
```

```html
<gs-button id="filters-button">Filters</gs-button>
<gs-popover for="filters-button">
  <h2 slot="heading">Filter results</h2>
  <gs-checkbox>In stock</gs-checkbox>
  <gs-checkbox>On sale</gs-checkbox>
</gs-popover>
```

- **Name the panel:** put a heading in the `heading` slot, or set `label` when there's no visible
  heading. Screen reader users hear "Filter results, dialog".
- **Place the popover right after its trigger** in the page. Tab then goes from the button into
  the open panel, and out of it to whatever follows, in every browser.
- **`for` is an ID in the same document** (or the same shadow root). In a framework, you can set
  the `trigger` property to the element instead.

### Popover or something else?

- **Popover** for a small panel people use and then leave: options, a form of a few fields, a
  short explanation with a link.
- **[Dialog](/components/dialog/)** when people must finish or cancel before going on, or the
  content is long. A dialog is modal; a popover isn't.
- **[Tooltip](/components/tooltip/)** for a short description of a control, shown on hover and
  focus, with nothing to press inside.
- **[Menu Button](/components/menu-button/)** for a list of actions, and
  **[Select](/components/select/)** for choosing one value: both have the keyboard people expect
  for lists.
- **[Disclosure](/components/disclosure/)** for content that should push the page down rather
  than cover it.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Filter panel

Press the button: the panel opens below it and focus moves to the first checkbox. Press Escape,
press outside the panel, or Tab past the Done button to close it; focus goes back to the button
(or stays where Tab took it). Done calls `hide()`.

```html
<!-- example: default -->
<gs-button id="filters-trigger">Filters</gs-button>
<gs-popover for="filters-trigger" id="filters-popover">
  <h3 slot="heading" style="margin: 0">Filter results</h3>
  <div class="gs-stack gs-gap--2">
    <gs-checkbox checked>In stock</gs-checkbox>
    <gs-checkbox>On sale</gs-checkbox>
    <gs-checkbox>Free delivery</gs-checkbox>
    <gs-button id="filters-done" variant="primary">Done</gs-button>
  </div>
</gs-popover>
<script>
  document
    .querySelector('#filters-done')
    .addEventListener('click', () => document.querySelector('#filters-popover').hide());
</script>
```

`hide()` is a change made by code, so it fires no events. React to the Done button's own
`click`, as here, if your page needs to know.

### Placement

`placement` picks the side of the trigger: `bottom` (the default), `top`, `start`, or `end`
(before or after it in the reading direction, so `end` is on the left in right-to-left text). The panel
is centered on the trigger and moves to the other side when there's no room.

```html
<!-- example: placement -->
<div class="gs-cluster gs-gap--2">
  <gs-button id="place-above">Above</gs-button>
  <gs-popover for="place-above" placement="top" label="Above">
    <p style="margin: 0">Shown above the button.</p>
  </gs-popover>
  <gs-button id="place-start">Start</gs-button>
  <gs-popover for="place-start" placement="start" label="Start">
    <p style="margin: 0">Shown before the button.</p>
  </gs-popover>
  <gs-button id="place-end">End</gs-button>
  <gs-popover for="place-end" placement="end" label="End">
    <p style="margin: 0">Shown after the button.</p>
  </gs-popover>
</div>
```

### Explanation behind a button (toggletip)

A short explanation with a link, opened by an icon-only info button. With no heading, `label`
names the panel. The panel takes focus itself only when nothing inside it can; here focus goes to
the link.

```html
<!-- example: toggletip -->
<section
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Order summary</strong>
  <div class="gs-split"><span>Mooring line, 12 m × 2</span><span>$96.00</span></div>
  <div class="gs-split"><span>Fender, cylinder × 1</span><span>$24.00</span></div>
  <div class="gs-split gs-align--center">
    <span class="gs-cluster gs-gap--1 gs-align--center">
      Delivery estimate: 2–4 days
      <gs-button id="estimate-trigger" size="xs" label="About delivery estimates"
        ><svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        >
          <circle cx="8" cy="8" r="6.5" />
          <path d="M8 7v4M8 5h0" /></svg
      ></gs-button>
      <gs-popover for="estimate-trigger" label="About delivery estimates">
        <p style="margin: 0">
          Estimates count working days from dispatch.
          <a href="#delivery">Delivery times by region</a>
        </p>
      </gs-popover>
    </span>
    <span>Free</span>
  </div>
  <div
    class="gs-split gs-border"
    style="border-inline: 0; border-block-end: 0; padding-block-start: 0.75rem"
  >
    <strong>Total</strong><strong>$120.00</strong>
  </div>
</section>
```

### Share panel

A field and a copy button. Both are ordinary Gesso controls; the popover adds nothing to them.

```html
<!-- example: share -->
<article
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="gs-split gs-align--center">
    <div class="gs-stack gs-gap--1">
      <strong>Winter berthing rates</strong>
      <span class="gs-fg--subtle gs-text--sm">Harbour office · 2 December</span>
    </div>
    <gs-button id="share-trigger">Share</gs-button>
  </div>
  <gs-popover for="share-trigger">
    <h3 slot="heading" style="margin: 0">Share this page</h3>
    <div class="gs-stack gs-gap--2">
      <gs-input
        id="share-link"
        label="Link"
        readonly
        value="https://harbourline.example/rates"
      ></gs-input>
      <div class="gs-cluster gs-gap--2">
        <gs-copy-button from="share-link">Copy link</gs-copy-button>
        <a
          href="mailto:?subject=Winter%20berthing%20rates&amp;body=https%3A%2F%2Fharbourline.example%2Frates"
          >Email</a
        >
      </div>
    </div>
  </gs-popover>
  <p>Winter rates apply from 1 November to 31 March.</p>
</article>
```

### A plain button as the trigger

Any button works. The popover writes `aria-expanded` and `aria-controls` onto it; it removes them
when it's taken out of the page. If you've written `aria-expanded` yourself, the popover leaves it
alone and warns in the console.

```html
<!-- example: native-trigger -->
<button id="native-trigger" type="button">Options</button>
<gs-popover for="native-trigger" label="Options">
  <div class="gs-stack gs-gap--2">
    <label><input type="checkbox" /> Compact rows</label>
    <label><input type="checkbox" checked /> Show images</label>
  </div>
</gs-popover>
```

### Reacting to opening and closing

The user opening or closing it fires `gs-before-open` / `gs-before-close` (cancelable),
then `gs-open` / `gs-close`. `detail.cause` says why: `trigger`, `escape`, `outside` (a
press outside, or another popover opening), or `focus` (focus moved away).

```html
<!-- example: events -->
<div class="gs-stack gs-gap--3 gs-width--full">
  <header class="gs-split gs-align--center gs-border gs-rounded--md" style="padding: 0.5rem 1rem">
    <strong>Harbourline</strong>
    <div>
      <gs-button id="events-trigger" label="Notifications" size="s"
        ><svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linejoin="round"
        >
          <path d="M4 11V7a4 4 0 0 1 8 0v4l1.5 1.5h-11zM6.5 14h3" /></svg
      ></gs-button>
      <gs-popover for="events-trigger" id="events-popover" placement="bottom" label="Notifications">
        <p style="margin: 0">No new notifications. <a href="#settings">Notification settings</a></p>
      </gs-popover>
    </div>
  </header>
  <div class="gs-stack gs-gap--1">
    <strong>Your bookings</strong>
    <span class="gs-fg--subtle">Berth B12 · 12–15 December</span>
  </div>
  <output id="events-log" class="gs-fg--subtle gs-text--sm">Closed</output>
</div>
<script>
  {
    const popover = document.querySelector('#events-popover');
    const log = document.querySelector('#events-log');
    popover.addEventListener('gs-open', () => (log.textContent = 'Open'));
    popover.addEventListener(
      'gs-close',
      (event) => (log.textContent = `Closed (cause: ${event.detail.cause})`),
    );
  }
</script>
```

### Keeping it open for one cause

Every close can be canceled. This panel ignores presses outside, so people can copy text from
the page into it, but still closes on Escape, its button, and focus leaving.

```html
<!-- example: keep-open -->
<gs-button id="note-trigger">Add a note</gs-button>
<gs-popover for="note-trigger" id="note-popover" label="Add a note">
  <label for="note-text">Note</label>
  <textarea id="note-text" rows="3" style="display: block; inline-size: 100%"></textarea>
</gs-popover>
<script>
  document.querySelector('#note-popover').addEventListener('gs-before-close', (event) => {
    if (event.detail.cause === 'outside') event.preventDefault();
  });
</script>
```

If you cancel a `focus` close, the open panel can cover what the user moved to (WCAG 2.4.11,
Focus Not Obscured): you are then responsible for keeping that content visible.

### Opening from code

`show()`, `hide()`, and `toggle()` change it without events, and `show()` doesn't move focus,
since your code may open it while the user is elsewhere. Call `focus()` afterwards to move focus
in.

```html
<!-- example: from-code -->
<div class="gs-cluster gs-gap--2">
  <gs-button id="tour-trigger">Help</gs-button>
  <gs-popover for="tour-trigger" id="tour-popover" label="Getting started">
    <p style="margin: 0">New here? <a href="#guide">Read the guide</a>.</p>
  </gs-popover>
  <gs-button id="tour-open" variant="primary">Show help and focus it</gs-button>
</div>
<script>
  document.querySelector('#tour-open').addEventListener('click', async () => {
    const popover = document.querySelector('#tour-popover');
    popover.show();
    await popover.updateComplete;
    popover.focus();
  });
</script>
```

Only one popover is open at a time: opening one closes the others, except a popover inside the
one that's open.

### Long content

The panel is at most 20rem tall (or the space on its side). Past that the body scrolls and the
heading stays put. A body with nothing focusable in it becomes a Tab stop, so keyboard users can
scroll it.

```html
<!-- example: long -->
<gs-button id="terms-trigger">Terms</gs-button>
<gs-popover for="terms-trigger">
  <h3 slot="heading" style="margin: 0">Terms of the offer</h3>
  <p style="margin-block-start: 0">
    The offer applies to orders placed between 1 and 31 December. One use per customer.
  </p>
  <p>Discounts apply to the item price before delivery, and can't be exchanged for cash.</p>
  <p>Items returned within 30 days are refunded at the price paid after the discount.</p>
  <p>The offer can't be combined with other codes, gift cards, or staff discounts.</p>
  <p style="margin-block-end: 0">We may end the offer early if stock runs out.</p>
</gs-popover>
```

### Inside a dialog

A popover outside an open modal dialog can't be used (the browser makes everything outside the
dialog inert), so keep the popover next to its trigger, inside the dialog. The popover warns in
the console if its trigger is in a modal dialog it isn't in. Escape closes the popover first and
leaves the dialog open.

```html
<!-- example: in-dialog -->
<gs-button id="dialog-open">Edit profile</gs-button>
<gs-dialog id="profile-dialog" label="Edit profile">
  <div class="gs-cluster gs-gap--2">
    <gs-input label="Display name" value="Sam"></gs-input>
    <gs-button id="name-help" size="s">Rules</gs-button>
    <gs-popover for="name-help" label="Name rules">
      <p style="margin: 0">2 to 30 characters. Letters, numbers, and spaces.</p>
    </gs-popover>
  </div>
</gs-dialog>
<script>
  document
    .querySelector('#dialog-open')
    .addEventListener('click', () => document.querySelector('#profile-dialog').show());
</script>
```

### Narrow screens

The panel is never wider than the screen less 16px on each side, and stays 16px inside it when
its trigger is at an edge.

```html
<!-- example: narrow -->
<div style="inline-size: 100%; display: flex; justify-content: space-between">
  <gs-button id="edge-start" size="s">Start edge</gs-button>
  <gs-popover for="edge-start" label="Start edge">
    <p style="margin: 0">
      A longer sentence that fills the panel to its widest, to show where it stops.
    </p>
  </gs-popover>
  <gs-button id="edge-end" size="s">End edge</gs-button>
  <gs-popover for="edge-end" label="End edge">
    <p style="margin: 0">
      A longer sentence that fills the panel to its widest, to show where it stops.
    </p>
  </gs-popover>
</div>
```

### Theming with tokens

```html
<!-- example: theming-tokens -->
<style>
  .compact-popover {
    --gs-popover-padding: var(--gs-space-3);
    --gs-popover-radius: var(--gs-radius-box);
    --gs-popover-max-inline-size: 16rem;
  }
</style>
<gs-button id="compact-trigger">Compact</gs-button>
<gs-popover class="compact-popover" for="compact-trigger" label="Compact">
  <p style="margin: 0">Less padding, smaller corners, narrower.</p>
</gs-popover>
```

Check contrast when you change colors: text 4.5:1 against the panel's background, and the border
3:1 against the page, since the border is what shows the panel's edge.

## Keyboard

| Key                          | Action                                                                                                                                         |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Enter or Space on the button | Opens the panel and moves focus into it; closes it when open                                                                                   |
| Escape                       | Closes the panel, with focus inside it or on the button; focus goes back to the button                                                         |
| Tab / Shift + Tab            | Moves through the panel's controls. Past the last one, it leaves and closes; before the first, it goes to the button, and the panel stays open |

A Select, Tooltip, or Combobox inside keeps its own Escape: the first Escape closes it, the next
closes the popover. Safari doesn't move to buttons with Tab unless "Press Tab to highlight each
item on a webpage" is on (or Option + Tab is used); the trigger behaves as a native button does
there.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

| Property    | Attribute   | Type                                    | Default    | Description                                                                  |
| ----------- | ----------- | --------------------------------------- | ---------- | ---------------------------------------------------------------------------- |
| `open`      | `open`      | `boolean`                               | `false`    | Whether the panel is shown. Reflects. Stays `false` without a trigger.       |
| `htmlFor`   | `for`       | `string`                                | `''`       | ID of the trigger, in the same tree.                                         |
| `trigger`   | none        | `HTMLElement \| null`                   | `null`     | The trigger element; wins over `for`.                                        |
| `label`     | `label`     | `string`                                | none       | The panel's name when it has no heading. Not shown.                          |
| `placement` | `placement` | `'bottom' \| 'top' \| 'start' \| 'end'` | `'bottom'` | Side of the trigger; moves to the other side when there's no room. Reflects. |

Methods: `show()`, `hide()`, `toggle(force?)` (no events; `show()` doesn't move focus), and
`focus()` (moves focus into the open panel). Events: `gs-before-open`, `gs-open`,
`gs-before-close`, `gs-close`, with `detail: { open, cause }`; the before-events are
cancelable. Slots: default (the content), `heading`. Parts: `base`, `header`, `body`.

Tokens: `--gs-popover-bg`, `-fg`, `-border-width`, `-border-color`, `-radius`, `-padding`,
`-gap`, `-offset`, `-max-inline-size`, `-max-block-size`, `-shadow`, `-motion-duration`, and
`-focus-ring-color`, each falling back to a semantic token.

## Accessibility notes

- **A named dialog:** the panel is a non-modal `dialog`, named by its heading or `label`. It
  warns in the console when it has neither.
- **The button says whether it's open:** `aria-expanded` is `true` or `false`, and
  `aria-controls` points at the popover.
- **Focus moves in and back:** opening from the button focuses the `autofocus` element inside,
  else the first focusable one, else the panel itself. Closing with focus inside returns it to the
  button.
- **It closes when focus leaves**, so an open panel never covers what the user moved to (WCAG
  2.4.11).
- **Not modal:** the page stays usable and Tab isn't trapped. Use a [Dialog](/components/dialog/)
  when people must finish before going on.
- **Motion:** the panel fades in and out, and not under reduced motion.
- **Forced colors:** the panel keeps its border, in the text color; the shadow goes.

## Known limits

- **Safari and the Tab order:** Chrome and Firefox put an open panel right after its button in the
  Tab order wherever it is in the page; Safari uses its place in the page. Keep the popover right
  after its trigger.
- **Firefox and right-to-left sections** in a left-to-right page: the panel appears on the far side.
- **Firefox closes without the fade.**
- **Not a hover card:** it opens only when the button is pressed. For descriptions on hover, use
  a [Tooltip](/components/tooltip/).
- **No close button** is built in: add a button that calls `hide()` when the panel needs one.
- **No arrow** pointing at the trigger.
- **Inside a modal dialog**, the popover must be inside the dialog too (above).

## Do and don't

- **Do** put the popover right after its trigger.
- **Do** name the panel with a heading or `label`.
- **Do** keep the content short; move long or required tasks to a [Dialog](/components/dialog/).
- **Do** give a Done or Close button when the panel holds a form.
- **Don't** open a popover on hover, or on page load without the user asking.
- **Don't** use a popover for a list of actions or choices: use a
  [Menu Button](/components/menu-button/) or [Select](/components/select/).
- **Don't** put a popover inside a `<p>` when its content has paragraphs, lists, or other
  blocks: the HTML parser ends the outer paragraph at the first block, so the popover is left
  empty and its content lands after it. Wrap the trigger and popover in a `<div>` or `<span>`.
