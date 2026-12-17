# Icon

`<gs-icon>` draws one small picture in the size and color of the text around it: one of
Gesso's 30 built-in icons, an SVG file, an icon from a library you register, or your own inline
`<svg>`. It is decorative and hidden from screen readers unless you give it a `label`, and the
icons that point along the line (chevrons, arrows, "external") turn round in right-to-left.

An icon takes no focus and does nothing when pressed. To make one do something, put it in a
[Button](/components/button/) or a link, and name that control.

Specification and design decisions: [`icon.spec.md`](./icon.spec.md). Visual specification:
[`icon.visual.md`](./icon.visual.md).

```html
<!-- example: hero -->
<section
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Booking B12 · 12–14 December</strong>
  <ul class="gs-reset-list gs-stack gs-gap--3">
    <li class="gs-cluster gs-gap--3 gs-align--start">
      <gs-icon name="success" style="color: var(--gs-color-success-icon)"></gs-icon>
      <div class="gs-stack gs-gap--1">
        <span>Payment received</span>
        <span class="gs-fg--subtle gs-text--sm">$240 on 3 December</span>
      </div>
    </li>
    <li class="gs-cluster gs-gap--3 gs-align--start">
      <gs-icon name="warning" style="color: var(--gs-color-warning-icon)"></gs-icon>
      <div class="gs-stack gs-gap--1">
        <span>Your card expires next month</span>
        <span class="gs-fg--subtle gs-text--sm">Update it before the balance is due</span>
      </div>
    </li>
    <li class="gs-cluster gs-gap--3 gs-align--start">
      <gs-icon name="info" style="color: var(--gs-color-info-icon)"></gs-icon>
      <div class="gs-stack gs-gap--1">
        <span>Arrive after 18:00?</span>
        <span class="gs-fg--subtle gs-text--sm">Call the harbour office on channel 12</span>
      </div>
    </li>
    <li class="gs-cluster gs-gap--3 gs-align--start">
      <gs-icon name="danger" style="color: var(--gs-color-danger-icon)"></gs-icon>
      <div class="gs-stack gs-gap--1">
        <span>Insurance certificate missing</span>
        <span class="gs-fg--subtle gs-text--sm">Upload it before you arrive</span>
      </div>
    </li>
  </ul>
  <div class="gs-cluster">
    <gs-button variant="primary">
      <gs-icon slot="start" name="download"></gs-icon>
      Download receipt
    </gs-button>
    <gs-button label="More actions"><gs-icon name="more"></gs-icon></gs-button>
  </div>
</section>
```

## Usage

With a bundler:

```js
import 'gesso/icon'; // registers <gs-icon>
```

```html
<gs-button><gs-icon slot="start" name="download"></gs-icon>Download</gs-button>
```

The button's text names it, so the icon has no `label` and isn't read.

### Icon or something else?

- **Icon** for a picture beside text, alone in a button that has its own name, or standing for a
  status next to a message.
- **An inline `<svg aria-hidden="true">`** for a one-off drawing that needs none of Icon's sizing,
  mirroring, or library loading.
- **[Badge](/components/badge/)** for a colored status chip, and **[Progress](/components/progress/)**
  for a spinner. Icons never move.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### The built-in set

Set `name` to one of these. Each is drawn on a 16 × 16 grid with a 1.5 stroke, round ends, and the
text color. ↔ marks the six that mirror in right-to-left.

```html
<!-- example: the-built-in-set -->
<ul
  class="gs-grid gs-grid--fill gs-width--full"
  role="list"
  style="--mn-grid-min: 9rem; list-style: none; padding: 0; margin: 0"
>
  <li><gs-icon name="check"></gs-icon> check</li>
  <li><gs-icon name="close"></gs-icon> close</li>
  <li><gs-icon name="plus"></gs-icon> plus</li>
  <li><gs-icon name="minus"></gs-icon> minus</li>
  <li><gs-icon name="chevron-up"></gs-icon> chevron-up</li>
  <li><gs-icon name="chevron-down"></gs-icon> chevron-down</li>
  <li><gs-icon name="chevron-start"></gs-icon> chevron-start ↔</li>
  <li><gs-icon name="chevron-end"></gs-icon> chevron-end ↔</li>
  <li><gs-icon name="arrow-up"></gs-icon> arrow-up</li>
  <li><gs-icon name="arrow-down"></gs-icon> arrow-down</li>
  <li><gs-icon name="arrow-start"></gs-icon> arrow-start ↔</li>
  <li><gs-icon name="arrow-end"></gs-icon> arrow-end ↔</li>
  <li><gs-icon name="sort"></gs-icon> sort</li>
  <li><gs-icon name="info"></gs-icon> info</li>
  <li><gs-icon name="success"></gs-icon> success</li>
  <li><gs-icon name="warning"></gs-icon> warning</li>
  <li><gs-icon name="danger"></gs-icon> danger</li>
  <li><gs-icon name="copy"></gs-icon> copy</li>
  <li><gs-icon name="download"></gs-icon> download</li>
  <li><gs-icon name="upload"></gs-icon> upload</li>
  <li><gs-icon name="external"></gs-icon> external ↔</li>
  <li><gs-icon name="new-tab"></gs-icon> new-tab ↔</li>
  <li><gs-icon name="eye"></gs-icon> eye</li>
  <li><gs-icon name="eye-off"></gs-icon> eye-off</li>
  <li><gs-icon name="person"></gs-icon> person</li>
  <li><gs-icon name="more"></gs-icon> more</li>
  <li><gs-icon name="grip"></gs-icon> grip</li>
  <li><gs-icon name="play"></gs-icon> play</li>
  <li><gs-icon name="pause"></gs-icon> pause</li>
  <li><gs-icon name="eyedropper"></gs-icon> eyedropper</li>
</ul>
```

The names are also exported as `ICON_NAMES`, with the type `GsIconName`. An unknown name draws
nothing, fires `error`, and logs one warning.

### Sizes

An icon is 1em square: the size of the text it sits in. Change the text size, or set
`--gs-icon-size`.

```html
<!-- example: sizes -->
<p class="gs-cluster">
  <span style="font-size: 0.75rem"><gs-icon name="info"></gs-icon> Caption</span>
  <span><gs-icon name="info"></gs-icon> Body</span>
  <span style="font-size: 1.5rem"><gs-icon name="info"></gs-icon> Heading</span>
  <gs-icon name="info" style="--gs-icon-size: 3rem"></gs-icon>
</p>
```

It sits on the text's line centered on the capitals (`--gs-icon-vertical-align`, -0.125em).
Keep a named icon at 16px or larger; the caption size is for decorative icons.

### Colors

The icon draws in the text color. Set `color` on it, or `--gs-icon-color`. The tone colors
are tokens: `--gs-color-info-icon`, `-success-icon`, `-warning-icon`, and `-danger-icon`.

```html
<!-- example: colors -->
<section
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Harbour conditions</strong>
  <ul class="gs-reset-list gs-grid gs-grid--cols-2 gs-gap--3">
    <li class="gs-cluster gs-gap--3 gs-align--start">
      <gs-icon name="info" label="Information" style="color: var(--gs-color-info-icon)"></gs-icon>
      <div class="gs-stack gs-gap--1">
        <span>Wind</span>
        <span class="gs-fg--subtle gs-text--sm">SW 12 knots</span>
      </div>
    </li>
    <li class="gs-cluster gs-gap--3 gs-align--start">
      <gs-icon name="success" label="Calm" style="color: var(--gs-color-success-icon)"></gs-icon>
      <div class="gs-stack gs-gap--1">
        <span>Sea</span>
        <span class="gs-fg--subtle gs-text--sm">Slight</span>
      </div>
    </li>
    <li class="gs-cluster gs-gap--3 gs-align--start">
      <gs-icon name="warning" label="Warning" style="color: var(--gs-color-warning-icon)"></gs-icon>
      <div class="gs-stack gs-gap--1">
        <span>Gale warning</span>
        <span class="gs-fg--subtle gs-text--sm">From 18:00</span>
      </div>
    </li>
    <li class="gs-cluster gs-gap--3 gs-align--start">
      <gs-icon name="danger" label="Closed" style="color: var(--gs-color-danger-icon)"></gs-icon>
      <div class="gs-stack gs-gap--1">
        <span>Channel</span>
        <span class="gs-fg--subtle gs-text--sm">Closed to 22:00</span>
      </div>
    </li>
  </ul>
</section>
```

Each tone has its own shape, so the four aren't told apart by color alone. A named icon needs
3:1 contrast against what's behind it; the tone tokens meet it on the page and on their own tone
backgrounds.

### Stroke

`--gs-icon-stroke-width` changes the built-in icons' line weight (1.5 by default, in the 16 ×
16 grid). Icons from files keep their own.

```html
<!-- example: stroke -->
<p class="gs-cluster" style="font-size: 2rem">
  <gs-icon name="close" style="--gs-icon-stroke-width: 1"></gs-icon>
  <gs-icon name="close"></gs-icon>
  <gs-icon name="close" style="--gs-icon-stroke-width: 2.5"></gs-icon>
</p>
```

### Decorative or named

Without `label`, an icon is decorative: screen readers skip it, which is right when the words
beside it say the same thing. With `label`, it is an image with that name. Name an icon when it
carries meaning the text doesn't, such as a status with no word for it.

```html
<!-- example: decorative-or-named -->
<section
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Before you arrive</strong>
  <ul class="gs-reset-list gs-stack gs-gap--2">
    <li><gs-icon name="check"></gs-icon> Booking confirmed</li>
    <li><gs-icon name="check"></gs-icon> Gate code sent</li>
    <li>
      <gs-icon name="warning" label="Warning" style="color: var(--gs-color-warning-icon)"></gs-icon>
      Insurance expires in 5 days
    </li>
  </ul>
</section>
```

The first is read as "Saved". In the second, screen readers also meet an image named "Warning" before the text.

### In buttons

Beside a button's text, leave the icon decorative. In a button with no text, name the button, not
the icon: give [Button](/components/button/) a `label`, and give a native `<button>` an
`aria-label`.

```html
<!-- example: in-buttons -->
<section
  class="gs-split gs-align--center gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="gs-stack gs-gap--1">
    <strong>Berth plan.pdf</strong>
    <span class="gs-fg--subtle gs-text--sm">PDF · 1.4 MB · page 1 of 3</span>
  </div>
  <div class="gs-cluster gs-gap--2">
    <gs-button variant="primary">
      <gs-icon slot="start" name="download"></gs-icon>
      Download
    </gs-button>
    <gs-button>
      Next page
      <gs-icon slot="end" name="chevron-end"></gs-icon>
    </gs-button>
    <gs-button label="More actions"><gs-icon name="more"></gs-icon></gs-button>
    <button type="button" aria-label="Close"><gs-icon name="close"></gs-icon></button>
  </div>
</section>
```

A named icon alone in a button names it too, but one name on the control is easier to keep right.

### Mirroring

`chevron-start`, `chevron-end`, `arrow-start`, `arrow-end`, `external`, and `new-tab` point the
other way in right-to-left text, so "end" is always where the line ends. Add `mirror` to turn any
other icon round, such as your own arrow. `play` doesn't mirror: media controls keep their
direction.

```html
<!-- example: right-to-left -->
<div class="gs-stack">
  <p>
    <gs-button>Next<gs-icon slot="end" name="chevron-end"></gs-icon></gs-button>
    <gs-icon name="play"></gs-icon>
  </p>
  <p dir="rtl" lang="ar">
    <gs-button>التالي<gs-icon slot="end" name="chevron-end"></gs-icon></gs-button>
    <gs-icon name="play"></gs-icon>
  </p>
</div>
```

`:state(mirrored)` matches an icon drawn turned round.

### From a file

`src` loads an SVG file. The file is fetched, cleaned (scripts, event handlers, styles, and links
out of the file are removed), and drawn inline, so `currentColor` in the file follows the text
color. A file is fetched once per page, however many icons use it.

```html
<!-- example: from-a-file -->
<gs-card>
  <h3 slot="heading">Berth C12</h3>
  <p class="gs-cluster gs-gap--2 gs-align--center">
    12 m · power, water ·
    <gs-icon
      src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linejoin='round'%3E%3Cpath d='M8 1.5l1.9 4.1 4.5.5-3.4 3 1 4.4L8 11.3l-4 2.2 1-4.4-3.4-3 4.5-.5z'/%3E%3C/svg%3E"
      style="color: var(--gs-color-warning-icon)"
    ></gs-icon>
    Favorite
  </p>
</gs-card>
```

A file on another site needs CORS, and the page's `connect-src` must allow it. While it loads the
icon keeps its space empty (`:state(loading)`); if it fails, nothing is drawn (`:state(error)`).

### Your own SVG

Put an `<svg>` inside the icon to draw it yourself, with no file. It wins over `src` and `name`,
and the icon sizes it. Always give it `aria-hidden="true"`: the icon never changes your SVG, and
without it some browsers read the SVG as a second, unnamed image. Name the icon with `label`.

```html
<!-- example: your-own-svg -->
<p>
  <gs-icon label="Build bot">
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linejoin="round"
    >
      <rect x="3" y="5" width="10" height="8" rx="2" />
      <path d="M8 2.5V5" />
    </svg>
  </gs-icon>
  Build bot
</p>
```

Only the first child `<svg>` is shown; other content is ignored, with a warning.

### An icon library

Register a library once, with a function that turns an icon's name into its file's URL. Then
`library` and `name` pick an icon from it. `mutate` can change each drawing before it's shown.

```js
import { registerIconLibrary } from 'gesso/icon';

registerIconLibrary('brand', {
  resolve: (name) => `/icons/brand/${name}.svg`,
  mutate: (svg) => svg.setAttribute('fill', 'currentColor'),
});
```

```html
<gs-icon library="brand" name="rocket" label="Launch"></gs-icon>
```

An icon whose library isn't registered yet waits, empty, and draws as soon as it is, so the order
your scripts run in doesn't matter. If the library is still missing a second after the page has
loaded, one warning names it. Registering the same name again replaces the library and redraws its
icons; `unregisterIconLibrary(name)` removes it. The name `gesso` is reserved.

### Following the load

An icon from `src` or a library fires `load` when it's drawn and `error` when it fails, like a
native `<img>` (they don't bubble). Built-in icons are drawn at once and fire no `load`.

```html
<!-- example: following-the-load -->
<gs-icon id="watched" label="Favorite"></gs-icon>
<gs-button id="good-file">Load a file</gs-button>
<gs-button id="bad-file">Load a broken file</gs-button>
<p id="icon-status" role="status">Nothing loaded</p>
<script>
  const icon = document.querySelector('#watched');
  const status = document.querySelector('#icon-status');
  icon.addEventListener('load', () => (status.textContent = 'Loaded'));
  icon.addEventListener('error', () => (status.textContent = 'Failed'));
  document.querySelector('#good-file').addEventListener('click', () => {
    icon.src =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linejoin='round'%3E%3Cpath d='M8 1.5l1.9 4.1 4.5.5-3.4 3 1 4.4L8 11.3l-4 2.2 1-4.4-3.4-3 4.5-.5z'/%3E%3C/svg%3E";
  });
  document.querySelector('#bad-file').addEventListener('click', () => {
    icon.src = 'data:text/plain,not%20an%20svg';
  });
</script>
```

### Theming with tokens

```html
<!-- example: theming-with-tokens -->
<style>
  .big-icons {
    --gs-icon-size: 1.5em;
    --gs-icon-color: var(--gs-color-link);
    --gs-icon-stroke-width: 1.25;
  }
</style>
<p class="big-icons"><gs-icon name="external"></gs-icon> Documentation</p>
```

The parts are `base` (the box) and `svg` (the drawing, when it isn't your own slotted SVG), for
anything tokens don't cover.

## Keyboard

None. An icon isn't a Tab stop and handles no keys. Inside a button or link, that control's keys
apply.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

| Property  | Attribute | Type      | Default | Description                                                                           |
| --------- | --------- | --------- | ------- | ------------------------------------------------------------------------------------- |
| `name`    | `name`    | `string`  | none    | A built-in icon's name, or the name a `library` resolves.                             |
| `library` | `library` | `string`  | none    | A library registered with `registerIconLibrary()`.                                    |
| `src`     | `src`     | `string`  | none    | URL of an SVG file, fetched, cleaned, and drawn inline.                               |
| `label`   | `label`   | `string`  | none    | The icon's name, read as an image. None or blank: decorative.                         |
| `mirror`  | `mirror`  | `boolean` | `false` | Turns the icon round in right-to-left. Directional built-ins do it already. Reflects. |

Module functions: `registerIconLibrary(name, { resolve, mutate? })`,
`unregisterIconLibrary(name)`, and `ICON_NAMES`. Events: `load` and `error` (`Event`, not
bubbling, as native). Slot: the default slot, for one `<svg>`. Parts: `base`, `svg`. Custom
states: `:state(labeled)`, `:state(loading)`, `:state(error)`, `:state(mirrored)`.

## Accessibility notes

- **Decorative by default:** with no `label`, nothing is exposed, so an icon beside words that say
  the same thing isn't read twice.
- **Named with `label`:** the icon is an image with that name, on the element itself, read in its
  place in the text.
- **In a control:** a button or link is named by its own text or label. An icon alone in it can
  name it with `label`, but naming the control is clearer.
- **Your own SVG** needs `aria-hidden="true"`, or it is read as a second image with no name.
- **Color alone:** the tone icons have different shapes, so they still differ without color.
- **Contrast:** the icon is the text color, so it matches the text's contrast. Check your own
  colors at 3:1 for a named icon.
- **Forced colors:** the icon takes the system text color (the button text color in a button).
- **Motion:** none.

## Known limits

- **Before the script loads,** built-in and file icons show nothing; only a slotted `<svg>` shows.
  Reserve the space so the line doesn't shift:
  `gs-icon:not(:defined) { display: inline-block; inline-size: 1em; block-size: 1em; }`
- **Trusted Types:** on a page that requires Trusted Types, loading from `src` or a library needs a
  policy named `gs-icon`. Add it to the `trusted-types` directive (with `lit-html`). Built-in
  and slotted icons never need it.
- **Files from another site** need CORS, and the page's `connect-src` must allow them.
- **`:state(mirrored)`** is updated when the icon renders. The drawing itself turns round as soon as
  the direction changes; the state catches up at the icon's next update.
- **Not an `<img>`:** icons aren't in `document.images` and can't be saved or dragged as images.

## Do and don't

- **Do** leave `label` off when the words beside the icon say the same thing.
- **Do** name the button, not the icon, in an icon-only button.
- **Do** give every slotted `<svg>` `aria-hidden="true"`.
- **Do** use `chevron-start` / `chevron-end` and `arrow-start` / `arrow-end` for "back" and "next",
  so they point the right way in every language.
- **Don't** put a click listener on an icon: wrap it in a button or a link.
- **Don't** use color as the only difference between two icons.
- **Don't** set `--gs-icon-size` in pixels inside text that readers can enlarge; keep it in
  `em` so the icon grows with the text.
