# Drawer

`<sta-drawer>` is a modal panel that slides in from one edge of the screen: site navigation on
a narrow screen, filters for a list, the details of a selected row, or a short form. It
implements the
[WAI-ARIA APG Dialog (Modal) pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
by wrapping the native `<dialog>` element, exactly as [Dialog](/components/dialog/) does: while
it is open the page behind can't be clicked, focused, or read by screen readers, and Escape
closes it. Only its position, size, and motion differ.

Specification and design decisions: [`drawer.spec.md`](./drawer.spec.md).

```html
<!-- example: hero -->
<section class="sta-stack sta-gap--3 sta-width--full">
  <div class="sta-split sta-align--center">
    <strong>24 berths</strong>
    <sta-button id="hero-open">Filters</sta-button>
  </div>
  <ul class="sta-reset-list sta-grid sta-grid--fit sta-gap--2">
    <li class="sta-stack sta-gap--1 sta-border sta-rounded--md" style="padding: 0.75rem 1rem">
      <strong>Berth B12</strong><span class="sta-fg--subtle sta-text--sm">$120 a night</span>
    </li>
    <li class="sta-stack sta-gap--1 sta-border sta-rounded--md" style="padding: 0.75rem 1rem">
      <strong>Berth A7</strong><span class="sta-fg--subtle sta-text--sm">$210 a night</span>
    </li>
    <li class="sta-stack sta-gap--1 sta-border sta-rounded--md" style="padding: 0.75rem 1rem">
      <strong>Berth C3</strong><span class="sta-fg--subtle sta-text--sm">$100 a night</span>
    </li>
    <li class="sta-stack sta-gap--1 sta-border sta-rounded--md" style="padding: 0.75rem 1rem">
      <strong>Berth D1</strong><span class="sta-fg--subtle sta-text--sm">$140 a night</span>
    </li>
    <li class="sta-stack sta-gap--1 sta-border sta-rounded--md" style="padding: 0.75rem 1rem">
      <strong>Berth A2</strong><span class="sta-fg--subtle sta-text--sm">$190 a night</span>
    </li>
    <li class="sta-stack sta-gap--1 sta-border sta-rounded--md" style="padding: 0.75rem 1rem">
      <strong>Berth C9</strong><span class="sta-fg--subtle sta-text--sm">$95 a night</span>
    </li>
  </ul>
</section>

<sta-drawer id="hero-drawer">
  <h2 slot="heading">Filters</h2>
  <div class="sta-stack sta-gap--3">
    <sta-checkbox name="stock" checked>In stock</sta-checkbox>
    <sta-checkbox name="sale">On sale</sta-checkbox>
    <sta-checkbox name="shipping">Free shipping</sta-checkbox>
  </div>
  <sta-button slot="footer" variant="primary">Apply</sta-button>
  <sta-button slot="footer">Clear</sta-button>
</sta-drawer>

<script>
  {
    const drawer = document.querySelector('#hero-drawer');
    document.querySelector('#hero-open').addEventListener('click', () => drawer.show());
    for (const button of drawer.querySelectorAll('[slot="footer"]')) {
      button.addEventListener('click', () => drawer.requestClose());
    }
  }
</script>
```

## Usage

With a bundler:

```js
import 'staple-ui/drawer'; // registers <sta-drawer>
```

```html
<sta-button id="open-filters">Filters</sta-button>

<sta-drawer id="filters-drawer">
  <h2 slot="heading">Filters</h2>
  <sta-checkbox>In stock</sta-checkbox>
  <sta-button slot="footer" id="apply-filters">Apply</sta-button>
</sta-drawer>
```

Open it from code with `show()` or by setting `open`. Close it from your own buttons with
`requestClose(value)`, which the drawer treats as the user closing it. When it closes, focus
goes back to the element that opened it.

### Drawer or something else?

- **Drawer** suits a task that needs more room than a dialog but should keep the page in view:
  navigation, filters, details, a short form.
- **[Dialog](/components/dialog/)** suits a short task in the middle of the screen, such as
  confirming an action.
- **[Popover](/components/popover/)** suits a small panel next to the button that opens it,
  without making the page inert.
- A sidebar that is always part of the page isn't a drawer: use a native `<aside>` or `<nav>`
  with the [layout utilities](/utilities/).

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Filters (the default, at the end)

A drawer opens at the inline end: on the right in left-to-right text. The body scrolls between
the heading and the footer. Here a `<form method="dialog">` closes it, and the submit button's
`value` becomes `returnValue`.

```html
<!-- example: default -->
<sta-button id="filters-open">Filters</sta-button>
<p id="filters-result" role="status"></p>

<sta-drawer id="filters">
  <h2 slot="heading">Filters</h2>
  <form method="dialog" id="filters-form">
    <sta-checkbox name="stock">In stock</sta-checkbox>
    <sta-checkbox name="sale">On sale</sta-checkbox>
  </form>
  <button slot="footer" form="filters-form" value="apply">Apply</button>
  <button slot="footer" form="filters-form" value="cancel">Cancel</button>
</sta-drawer>

<script>
  const filters = document.querySelector('#filters');
  document.querySelector('#filters-open').addEventListener('click', () => filters.show());
  filters.addEventListener('sta-close', (event) => {
    const value = event.detail.returnValue || 'dismissed';
    document.querySelector('#filters-result').textContent = `Closed: ${value}`;
  });
</script>
```

Apply comes first: a form's first submit button is its default button, so Enter in a field
applies. As in Dialog, use native `<button>` elements to submit a `method="dialog"` form, or call
`requestClose(value)` from a Staple button.

### Navigation (at the start, closed by a backdrop click)

`placement="start"` opens it at the inline start: on the left in left-to-right text, on the
right in right-to-left. `light-dismiss` lets a click outside close it, which suits a menu with no
unsaved input. With no visible heading, give it a `label`.

```html
<!-- example: navigation -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <header class="sta-split sta-align--center">
    <div class="sta-cluster sta-gap--2 sta-align--center">
      <sta-button id="menu-open" label="Menu" size="s"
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
          <path d="M2 4h12M2 8h12M2 12h12" /></svg
      ></sta-button>
      <strong>Harbourline</strong>
    </div>
    <sta-button size="s">Sign in</sta-button>
  </header>
  <div class="sta-stack sta-gap--1">
    <strong class="sta-text--xl">Moorings for every boat</strong>
    <span class="sta-fg--subtle">Book a berth for a night or a season.</span>
  </div>
</section>

<sta-drawer id="menu" placement="start" label="Site navigation" light-dismiss>
  <nav aria-label="Site">
    <ul class="sta-reset-list sta-stack sta-gap--3">
      <li>
        <a href="#home" aria-current="page"><strong>Home</strong></a>
      </li>
      <li><a href="#berths">Berths</a></li>
      <li><a href="#services">Services</a></li>
      <li><a href="#support">Support</a></li>
    </ul>
  </nav>
</sta-drawer>

<script>
  document
    .querySelector('#menu-open')
    .addEventListener('click', () => document.querySelector('#menu').show());
</script>
```

### Top and bottom

`placement="top"` and `placement="bottom"` run the full width of the screen and are as tall as
their content, up to `--sta-drawer-size` (20rem by default); a taller body scrolls.

```html
<!-- example: placements -->
<sta-button data-placement="top">Top</sta-button>
<sta-button data-placement="bottom">Bottom</sta-button>
<sta-button data-placement="start">Start</sta-button>
<sta-button data-placement="end">End</sta-button>

<sta-drawer id="placement-drawer" light-dismiss>
  <h2 slot="heading">Share this page</h2>
  <p>Copy the link, or send it by email.</p>
  <sta-button slot="footer" id="placement-done">Done</sta-button>
</sta-drawer>

<script>
  const placementDrawer = document.querySelector('#placement-drawer');
  for (const button of document.querySelectorAll('[data-placement]')) {
    button.addEventListener('click', () => {
      placementDrawer.placement = button.dataset.placement;
      placementDrawer.show();
    });
  }
  document
    .querySelector('#placement-done')
    .addEventListener('click', () => placementDrawer.requestClose('done'));
</script>
```

### Details of a row

The first control in the body takes focus when it opens. For a panel of text you want read from
the start, put `autofocus` and `tabindex="-1"` on the heading instead. When nothing in a long body
can take focus, the body itself joins the Tab order so keyboard users can scroll it.

```html
<!-- example: details -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Orders</strong>
  <ul id="order-list" class="sta-reset-list sta-stack sta-gap--2">
    <li class="sta-split sta-align--center sta-nowrap">
      <sta-button
        size="s"
        data-order="1042"
        data-customer="Sam Rivera"
        data-total="$120.00"
        data-placed="2 December"
        data-items="3"
        >Order 1042</sta-button
      >
      <span class="sta-fg--subtle">Sam Rivera</span>
      <span>$120.00</span>
    </li>
    <li class="sta-split sta-align--center sta-nowrap">
      <sta-button
        size="s"
        data-order="1041"
        data-customer="Ada Moreno"
        data-total="$48.00"
        data-placed="1 December"
        data-items="1"
        >Order 1041</sta-button
      >
      <span class="sta-fg--subtle">Ada Moreno</span>
      <span>$48.00</span>
    </li>
    <li class="sta-split sta-align--center sta-nowrap">
      <sta-button
        size="s"
        data-order="1040"
        data-customer="Grace Hopper"
        data-total="$310.00"
        data-placed="30 November"
        data-items="5"
        >Order 1040</sta-button
      >
      <span class="sta-fg--subtle">Grace Hopper</span>
      <span>$310.00</span>
    </li>
  </ul>
</section>

<sta-drawer id="order">
  <h2 slot="heading" autofocus tabindex="-1" id="order-title">Order 1042</h2>
  <dl class="sta-stack sta-gap--2" style="margin: 0">
    <div class="sta-split">
      <dt class="sta-fg--subtle">Customer</dt>
      <dd style="margin: 0" id="order-customer"></dd>
    </div>
    <div class="sta-split">
      <dt class="sta-fg--subtle">Placed</dt>
      <dd style="margin: 0" id="order-placed"></dd>
    </div>
    <div class="sta-split">
      <dt class="sta-fg--subtle">Items</dt>
      <dd style="margin: 0" id="order-items"></dd>
    </div>
    <div class="sta-split">
      <dt class="sta-fg--subtle">Total</dt>
      <dd style="margin: 0" id="order-total"></dd>
    </div>
  </dl>
  <sta-button slot="footer">Refund</sta-button>
  <sta-button slot="footer" variant="primary">Mark shipped</sta-button>
</sta-drawer>

<script>
  {
    const drawer = document.querySelector('#order');
    for (const button of document.querySelectorAll('#order-list [data-order]')) {
      button.addEventListener('click', () => {
        const { order, customer, placed, items, total } = button.dataset;
        document.querySelector('#order-title').textContent = `Order ${order}`;
        document.querySelector('#order-customer').textContent = customer;
        document.querySelector('#order-placed').textContent = placed;
        document.querySelector('#order-items').textContent = items;
        document.querySelector('#order-total').textContent = total;
        drawer.show();
      });
    }
    for (const button of drawer.querySelectorAll('[slot="footer"]')) {
      button.addEventListener('click', () => drawer.requestClose());
    }
  }
</script>
```

### Keep it open

`sta-before-close` fires before every close the user asks for, and canceling it keeps the
drawer open, for example while a form has unsaved changes. Browsers let a page cancel Escape only
after the user has interacted with the drawer, so be ready for Escape to close it anyway; the
event's `cancelable` is then `false`.

```js
const drawer = document.querySelector('sta-drawer');
drawer.addEventListener('sta-before-close', (event) => {
  if (formHasUnsavedChanges() && !confirm('Discard your changes?')) event.preventDefault();
});
```

### Stop the page scrolling

The page behind is inert but can still scroll. To stop that, add this to your page's CSS; it
works because `open` reflects on the element.

```css
:root:has(sta-drawer[open]) {
  overflow: hidden;
}
```

### Hide it before it loads

Until the script defines the element, its content shows in the page. Hide it:

```css
sta-drawer:not(:defined) {
  display: none;
}
```

### Theming with tokens

```html
<!-- example: theming-tokens -->
<style>
  .wide-drawer {
    --sta-drawer-size: 28rem;
    --sta-drawer-radius: 0px;
    --sta-drawer-padding: 2rem;
  }
</style>
<sta-button id="wide-open">Open</sta-button>
<sta-drawer id="wide-drawer" class="wide-drawer">
  <h2 slot="heading">Wider, square, roomier</h2>
  <p>This drawer sets three component tokens.</p>
</sta-drawer>
<script>
  document
    .querySelector('#wide-open')
    .addEventListener('click', () => document.querySelector('#wide-drawer').show());
</script>
```

Drawer has its own tokens: Dialog's `--sta-dialog-*` tokens don't change it, so a page can
have a narrow dialog and a wide drawer. When you change `--sta-drawer-bg` or
`--sta-drawer-fg`, check that text still has at least 4.5:1 against the background.

### Theming with parts

Drawer has the same parts as Dialog, so a theme written for one carries to the other.

```html
<!-- example: theming-parts -->
<style>
  .ruled-drawer::part(footer) {
    border-block-start: 1px solid var(--sta-color-border-subtle);
    padding-block-start: 1rem;
  }
</style>
<sta-button id="ruled-open">Open</sta-button>
<sta-drawer id="ruled-drawer" class="ruled-drawer">
  <h2 slot="heading">A ruled footer</h2>
  <p>The footer has a line above it.</p>
  <sta-button slot="footer" id="ruled-ok">OK</sta-button>
</sta-drawer>
<script>
  const ruledDrawer = document.querySelector('#ruled-drawer');
  document.querySelector('#ruled-open').addEventListener('click', () => ruledDrawer.show());
  document.querySelector('#ruled-ok').addEventListener('click', () => ruledDrawer.requestClose());
</script>
```

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

| Property        | Attribute         | Type                                    | Default         | Description                                                                                                      |
| --------------- | ----------------- | --------------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------- |
| `open`          | `open`            | `boolean`                               | `false`         | Whether it is open, always modally. Reflects.                                                                    |
| `placement`     | `placement`       | `'end' \| 'start' \| 'top' \| 'bottom'` | `'end'`         | The edge it slides from. `start` and `end` follow the writing direction. Reflects. Unknown values read as `end`. |
| `label`         | `label`           | `string`                                | none            | The name when there is no visible heading.                                                                       |
| `closeLabel`    | `close-label`     | `string`                                | locale: `close` | The close button's name.                                                                                         |
| `noCloseButton` | `no-close-button` | `boolean`                               | `false`         | Removes the built-in close button. Reflects.                                                                     |
| `lightDismiss`  | `light-dismiss`   | `boolean`                               | `false`         | A click on the backdrop closes it. Reflects.                                                                     |
| `returnValue`   | none              | `string`                                | `''`            | The value it last closed with: a submit button's or `requestClose`'s.                                            |

| Method                       | Description                                                                 |
| ---------------------------- | --------------------------------------------------------------------------- |
| `show()` / `hide()`          | Open or close it. No events.                                                |
| `toggle(force?)`             | Switch, or set to `force`. Returns the new state. No events.                |
| `requestClose(returnValue?)` | Close as if the user asked: fires the close events, which can keep it open. |

| Event              | When                                                        | `detail`                       |
| ------------------ | ----------------------------------------------------------- | ------------------------------ |
| `sta-before-close` | Before a close the user asked for. Cancelable (see Escape). | `{ open: false, returnValue }` |
| `sta-close`        | After it closed and focus went back.                        | `{ open: false, returnValue }` |

Opening fires no events, because only code opens it.

| Slot      | Description                                           |
| --------- | ----------------------------------------------------- |
| `heading` | The visible title, usually an `h2`. Names the drawer. |
| (default) | The content. Scrolls when tall.                       |
| `footer`  | Actions. Give each one its own `slot="footer"`.       |

Parts: `dialog`, `header`, `heading`, `close-button`, `body`, `footer`.

| Custom property                 | Default                        | Description                                                                            |
| ------------------------------- | ------------------------------ | -------------------------------------------------------------------------------------- |
| `--sta-drawer-size`             | `--sta-size-drawer` (20rem)    | Width at `start` / `end`; the most height at `top` / `bottom`. Never the whole screen. |
| `--sta-drawer-bg`               | `--sta-color-surface`          | Background.                                                                            |
| `--sta-drawer-fg`               | `--sta-color-text`             | Text.                                                                                  |
| `--sta-drawer-padding`          | `--sta-space-6`                | Spacing at the panel's edges.                                                          |
| `--sta-drawer-gap`              | `--sta-space-4`                | Space between the header, body, and footer.                                            |
| `--sta-drawer-radius`           | `--sta-radius-popup`           | The two corners away from the edge.                                                    |
| `--sta-drawer-shadow`           | `--sta-shadow-raised`          | Elevation; removed in Windows Contrast themes.                                         |
| `--sta-drawer-backdrop`         | `--sta-color-backdrop`         | The color over the page.                                                               |
| `--sta-drawer-border-color`     | `--sta-color-border`           | The line on the side facing the page.                                                  |
| `--sta-drawer-focus-ring-color` | `--sta-focus-ring-color`       | The close button's and a scrolling body's focus ring.                                  |
| `--sta-drawer-motion-duration`  | `--sta-motion-duration-medium` | The slide and the backdrop fade; 0 when the user asks for reduced motion.              |

## Accessibility notes

- **Name every drawer**, with a heading in the `heading` slot or with `label`. The console warns
  once when a drawer has neither.
- **The page behind is inert** while the drawer is open: it can't be clicked, focused, or read by
  screen readers. A strip of the page always stays visible beside the drawer, so people can see
  they haven't left it.
- **Focus on open** goes to the element with `autofocus`, otherwise the first control in the
  content, then in the footer, then the close button. Focus moves at once; it doesn't wait for
  the slide.
- **Focus on close** returns to the element that opened the drawer. If that element was removed,
  focus goes to the page; move it somewhere sensible in `sta-close`.
- **Tab doesn't wrap.** From the last control, Tab moves to the browser's own controls, then
  back into the drawer; it never reaches the page behind (native `<dialog>` behavior).
- **Escape always closes.** You can delay it with `sta-before-close` only after the user has
  interacted with the drawer.
- **Placement is visual only.** Screen readers announce a drawer as a dialog wherever it sits.
- **Reduced motion:** with the system's reduce-motion setting on, the drawer appears and
  disappears without sliding.
- **Nested popups:** an open [Select](/components/select/) or [Tooltip](/components/tooltip/)
  inside takes the first Escape; the next one closes the drawer.
- **Windows Contrast themes:** the line on the inner edge uses the theme's text color, since the
  browser removes the shadow and the backdrop color.
- **Phones with a notch or a home bar:** the drawer adds the screen's safe-area insets to its
  padding on the edges it touches. Add `viewport-fit=cover` to your viewport `<meta>` for the
  insets to apply.
- **Safari:** with default settings Safari leaves buttons out of the Tab order, so Tab skips the
  close button and footer buttons there; Escape still closes the drawer.

## Known limits

- **Closing motion runs only in Chrome and Edge.** Firefox and Safari remove the drawer at once
  when it closes; opening slides in everywhere. Either way, focus returns and the page is usable
  straight away.
- **Modal only.** For a panel that stays beside the page, use a native `<aside>` with the layout
  utilities, or a [Popover](/components/popover/).
- **No swipe to close.** Use the close button, Escape, or `light-dismiss`.
- **Horizontal writing modes only.** In a vertical writing mode, `top` and `bottom` would be the
  sides; it isn't supported.
- **No built-in scroll lock**; use the CSS recipe above.
- **No invoker attributes.** `commandfor` and `popovertarget` don't open it yet; call `show()`.
- **Changing `placement` while open** moves the drawer at once, without sliding between edges.
- **Removing an open drawer** from the page closes it without events; it opens again if you put
  it back while `open` is still set.
- **Without JavaScript** nothing opens it, so keep essential navigation reachable another way,
  such as a link to a page that lists it.

## Do and don't

- **Do** give every drawer a heading or a `label`.
- **Do** use `placement="start"` for navigation and the default `end` for filters and details,
  as most people expect.
- **Do** keep the button that opens it visible, so people can find their way back.
- **Don't** open a drawer the user didn't ask for, such as on page load.
- **Don't** use `light-dismiss` on drawers with forms: a stray tap would throw away the input.
- **Don't** use a drawer for a short confirmation; a [Dialog](/components/dialog/) or
  [Alert Dialog](/components/alert-dialog/) keeps it in the middle of the screen.
- **Don't** wrap several footer actions in one element; give each its own `slot="footer"` so they
  are spaced.
