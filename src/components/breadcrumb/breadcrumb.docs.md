# Breadcrumb

`<sta-breadcrumb>` shows the trail of pages above the current one: Home › Docs › Breadcrumb.
It implements the
[WAI-ARIA APG Breadcrumb pattern](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/) with
native elements: a `<nav>` landmark named "Breadcrumb" around an ordered list, one item per
crumb, so screen reader users can jump to it from their landmarks list and hear how many levels
there are. Separators are drawn, so they're never read out.

Specification and design decisions: [`breadcrumb.spec.md`](./breadcrumb.spec.md).

```html
<!-- example: hero -->
<div
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div
    class="sta-split sta-align--center"
    style="padding-block-end: 0.75rem; border-block-end: 1px solid var(--sta-color-border-subtle)"
  >
    <strong>Harbourline</strong>
    <ul class="sta-cluster sta-gap--4 sta-reset-list sta-text--sm" role="list">
      <li><a href="#">Berths</a></li>
      <li><a href="#">Services</a></li>
      <li><a href="#">Account</a></li>
    </ul>
  </div>
  <sta-breadcrumb>
    <sta-breadcrumb-item href="/">Home</sta-breadcrumb-item>
    <sta-breadcrumb-item href="#">Pontoon C</sta-breadcrumb-item>
    <sta-breadcrumb-item>Berth C12</sta-breadcrumb-item>
  </sta-breadcrumb>
  <div class="sta-stack sta-gap--1">
    <strong>Berth C12</strong>
    <span class="sta-fg--subtle sta-text--sm">12 m · shore power · near the showers</span>
  </div>
  <div class="sta-split sta-align--center">
    <strong>$120 a night</strong>
    <sta-button variant="primary">Book this berth</sta-button>
  </div>
</div>
```

## Usage

With a bundler:

```js
import 'staple-ui/breadcrumb'; // registers <sta-breadcrumb> and <sta-breadcrumb-item>
```

```html
<sta-breadcrumb>
  <sta-breadcrumb-item href="/">Home</sta-breadcrumb-item>
  <sta-breadcrumb-item href="/docs/">Docs</sta-breadcrumb-item>
  <sta-breadcrumb-item href="/docs/breadcrumb/">Breadcrumb</sta-breadcrumb-item>
</sta-breadcrumb>
```

Put one `<sta-breadcrumb-item>` per page in the trail, in order, ending with the current
page. An item with `href` renders a link; one without is plain text. The component puts each item
in its own list item. The current page is the item marked `current`, or else the last one: it
gets `aria-current="page"`.

Put the breadcrumb before the page's main heading, where people expect it.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### A trail

```html
<!-- example: default -->
<div
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div
    class="sta-split sta-align--center"
    style="padding-block-end: 0.75rem; border-block-end: 1px solid var(--sta-color-border-subtle)"
  >
    <strong>Harbourline</strong>
    <ul class="sta-cluster sta-gap--4 sta-reset-list sta-text--sm" role="list">
      <li><a href="#">Berths</a></li>
      <li><a href="#">Services</a></li>
      <li><a href="#">Account</a></li>
    </ul>
  </div>
  <sta-breadcrumb>
    <sta-breadcrumb-item href="/">Home</sta-breadcrumb-item>
    <sta-breadcrumb-item href="/components/breadcrumb/">Fuel dock</sta-breadcrumb-item>
  </sta-breadcrumb>
  <div class="sta-stack sta-gap--1">
    <strong>Fuel dock</strong>
    <span class="sta-fg--subtle sta-text--sm">Open 07:00–19:00 · diesel and petrol</span>
  </div>
</div>
```

The last item, the current page, is marked `aria-current="page"`, so screen readers say "current
page", and it's shown in a subtler color.

### The current page as text

If the current page shouldn't be a link, leave out its `href`. It's still marked as the current
page.

```html
<!-- example: text -->
<div
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div
    class="sta-split sta-align--center"
    style="padding-block-end: 0.75rem; border-block-end: 1px solid var(--sta-color-border-subtle)"
  >
    <strong>Harbourline</strong>
    <ul class="sta-cluster sta-gap--4 sta-reset-list sta-text--sm" role="list">
      <li><a href="#">Shop</a></li>
      <li><a href="#">Account</a></li>
    </ul>
  </div>
  <sta-breadcrumb>
    <sta-breadcrumb-item href="/">Home</sta-breadcrumb-item>
    <sta-breadcrumb-item>Rain jackets</sta-breadcrumb-item>
  </sta-breadcrumb>
  <strong>Rain jackets</strong>
  <ul class="sta-grid sta-grid--cols-2 sta-gap--2 sta-reset-list" role="list">
    <li class="sta-border sta-rounded--md" style="padding: 0.5rem 0.75rem">Coastal shell</li>
    <li class="sta-border sta-rounded--md" style="padding: 0.5rem 0.75rem">Harbour parka</li>
    <li class="sta-border sta-rounded--md" style="padding: 0.5rem 0.75rem">Deck smock</li>
    <li class="sta-border sta-rounded--md" style="padding: 0.5rem 0.75rem">Light shell</li>
  </ul>
</div>
```

### Marking the current page

When the current page isn't the last item, for example a trail that ends with the section a
search result is in, add `current` to it. Then the last item isn't marked.

```html
<!-- example: authored-current -->
<div
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div
    class="sta-split sta-align--center"
    style="padding-block-end: 0.75rem; border-block-end: 1px solid var(--sta-color-border-subtle)"
  >
    <strong>Harbourline</strong>
    <ul class="sta-cluster sta-gap--4 sta-reset-list sta-text--sm" role="list">
      <li><a href="#">Guides</a></li>
      <li><a href="#">Support</a></li>
    </ul>
  </div>
  <sta-breadcrumb>
    <sta-breadcrumb-item href="/">Home</sta-breadcrumb-item>
    <sta-breadcrumb-item href="/guides/" current>Guides</sta-breadcrumb-item>
    <sta-breadcrumb-item href="/guides/#theming">Theming</sta-breadcrumb-item>
  </sta-breadcrumb>
  <p class="sta-fg--subtle sta-text--sm">
    Theming is a section of this page; Guides is the page you are on.
  </p>
</div>
```

### Translating the name

The landmark is named "Breadcrumb" in English. Set `label` to tell two breadcrumbs apart on one
page, or to translate one. To translate every Staple component at once, register a translation (see [Translating Staple](/localization/)); `label` changes one element.

```html
<!-- example: label -->
<sta-breadcrumb label="Fil d’Ariane">
  <sta-breadcrumb-item href="/fr/">Accueil</sta-breadcrumb-item>
  <sta-breadcrumb-item href="/fr/docs/">Documentation</sta-breadcrumb-item>
  <sta-breadcrumb-item href="/fr/docs/breadcrumb/">Fil d’Ariane</sta-breadcrumb-item>
</sta-breadcrumb>
```

### Long trails

The trail wraps onto more lines when there isn't room; each separator stays with the crumb after
it.

```html
<!-- example: wrap -->
<div
  class="sta-stack sta-gap--3 sta-border sta-rounded--md"
  style="inline-size: 20rem; max-inline-size: 100%; padding: 1rem"
>
  <strong>Harbourline</strong>
  <sta-breadcrumb>
    <sta-breadcrumb-item href="/">Home</sta-breadcrumb-item>
    <sta-breadcrumb-item href="/accessibility/">Accessibility</sta-breadcrumb-item>
    <sta-breadcrumb-item href="/accessibility/keyboard/">Keyboard map</sta-breadcrumb-item>
    <sta-breadcrumb-item href="/accessibility/keyboard/exceptions/">Exceptions</sta-breadcrumb-item>
  </sta-breadcrumb>
  <p class="sta-fg--subtle sta-text--sm">Keys that work differently on this site.</p>
</div>
```

### Theming with tokens

```html
<!-- example: theming -->
<style>
  .roomy-breadcrumb {
    --sta-breadcrumb-gap: 0.75rem;
    --sta-breadcrumb-separator-color: var(--sta-color-border);
  }
</style>
<sta-breadcrumb class="roomy-breadcrumb">
  <sta-breadcrumb-item href="/">Home</sta-breadcrumb-item>
  <sta-breadcrumb-item href="/blog/">Blog</sta-breadcrumb-item>
  <sta-breadcrumb-item>Release notes</sta-breadcrumb-item>
</sta-breadcrumb>
```

Links use the text color, an underline on hover, and a focus ring. Restyle them with the tokens
above, set on `sta-breadcrumb`, or with `::part(link)` and `::part(text)` on the items. Keep
links and the current page at 4.5:1 against the background.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

| Property | Attribute | Type     | Default              | Description                                                         |
| -------- | --------- | -------- | -------------------- | ------------------------------------------------------------------- |
| `label`  | `label`   | `string` | locale: `breadcrumb` | The landmark's name, to translate it or tell two breadcrumbs apart. |

No methods and no events. Children: `<sta-breadcrumb-item>` elements, in order; other
children aren't shown. The component sets `slot="crumb-<n>"` on each item to place it in its list
item.

## API: sta-breadcrumb-item

| Property  | Attribute | Type      | Default | Description                                                                   |
| --------- | --------- | --------- | ------- | ----------------------------------------------------------------------------- |
| `href`    | `href`    | `string`  | none    | The page's URL. Without it, the crumb is text.                                |
| `current` | `current` | `boolean` | `false` | This crumb is the current page. With none marked, the last item is. Reflects. |

The item's text is its default slot, and names the link.

## Accessibility notes

- **A navigation landmark named "Breadcrumb"**, so screen reader users can jump to it, and an
  ordered list, so they hear "list, 3 items".
- **The current page** is announced as "current page" (from `aria-current="page"`): the item
  marked `current`, or else the last item.
- **Separators are drawn shapes**, not characters, so they're never read and never in the way.
- **No keys of its own:** the links are ordinary links in the Tab order. Safari's default
  settings leave links out of the Tab order; that's the browser's setting.
- **Each link is at least 24×24 CSS px**, and shows a focus ring when reached by keyboard.
- **Windows Contrast themes:** links use the system link color and separators the text color.

## Known limits

- **The link is rendered by the item**, inside its shadow root, so link features an `<a>` of your
  own would have aren't available: `target`, `download`, `rel`, and framework router links (a
  router's own link element). Navigation is an ordinary page load.
- **Only `<sta-breadcrumb-item>` children are crumbs**; anything else inside isn't shown.
- **No collapsing** of long trails into a "…" menu; they wrap instead.

## Do and don't

- **Do** put it before the main heading, and keep crumb names short and the same as the pages'
  titles.
- **Do** use a different `label` for each breadcrumb when a page has two.
- **Don't** use a breadcrumb as the site's main navigation, or for steps in a process.
- **Don't** add separator characters to the items' text; they'd be read out.
