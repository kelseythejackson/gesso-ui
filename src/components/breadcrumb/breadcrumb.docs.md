# Breadcrumb

`<gs-breadcrumb>` shows the trail of pages above the current one: Home › Docs › Breadcrumb.
It implements the
[WAI-ARIA APG Breadcrumb pattern](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/) with
native elements: a `<nav>` landmark named "Breadcrumb" around an ordered list, one item per
crumb, so screen reader users can jump to it from their landmarks list and hear how many levels
there are. Separators are drawn, so they're never read out.

Specification and design decisions: [`breadcrumb.spec.md`](./breadcrumb.spec.md).

```html
<!-- example: hero -->
<div
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <div
    class="gs-split gs-align--center"
    style="padding-block-end: 0.75rem; border-block-end: 1px solid var(--gs-color-border-subtle)"
  >
    <strong>Harbourline</strong>
    <ul class="gs-cluster gs-gap--4 gs-reset-list gs-text--sm" role="list">
      <li><a href="#">Berths</a></li>
      <li><a href="#">Services</a></li>
      <li><a href="#">Account</a></li>
    </ul>
  </div>
  <gs-breadcrumb>
    <gs-breadcrumb-item href="/">Home</gs-breadcrumb-item>
    <gs-breadcrumb-item href="#">Pontoon C</gs-breadcrumb-item>
    <gs-breadcrumb-item>Berth C12</gs-breadcrumb-item>
  </gs-breadcrumb>
  <div class="gs-stack gs-gap--1">
    <strong>Berth C12</strong>
    <span class="gs-fg--subtle gs-text--sm">12 m · shore power · near the showers</span>
  </div>
  <div class="gs-split gs-align--center">
    <strong>$120 a night</strong>
    <gs-button variant="primary">Book this berth</gs-button>
  </div>
</div>
```

## Usage

With a bundler:

```js
import 'gesso-ui/breadcrumb'; // registers <gs-breadcrumb> and <gs-breadcrumb-item>
```

```html
<gs-breadcrumb>
  <gs-breadcrumb-item href="/">Home</gs-breadcrumb-item>
  <gs-breadcrumb-item href="/docs/">Docs</gs-breadcrumb-item>
  <gs-breadcrumb-item href="/docs/breadcrumb/">Breadcrumb</gs-breadcrumb-item>
</gs-breadcrumb>
```

Put one `<gs-breadcrumb-item>` per page in the trail, in order, ending with the current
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
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <div
    class="gs-split gs-align--center"
    style="padding-block-end: 0.75rem; border-block-end: 1px solid var(--gs-color-border-subtle)"
  >
    <strong>Harbourline</strong>
    <ul class="gs-cluster gs-gap--4 gs-reset-list gs-text--sm" role="list">
      <li><a href="#">Berths</a></li>
      <li><a href="#">Services</a></li>
      <li><a href="#">Account</a></li>
    </ul>
  </div>
  <gs-breadcrumb>
    <gs-breadcrumb-item href="/">Home</gs-breadcrumb-item>
    <gs-breadcrumb-item href="/components/breadcrumb/">Fuel dock</gs-breadcrumb-item>
  </gs-breadcrumb>
  <div class="gs-stack gs-gap--1">
    <strong>Fuel dock</strong>
    <span class="gs-fg--subtle gs-text--sm">Open 07:00–19:00 · diesel and petrol</span>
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
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <div
    class="gs-split gs-align--center"
    style="padding-block-end: 0.75rem; border-block-end: 1px solid var(--gs-color-border-subtle)"
  >
    <strong>Harbourline</strong>
    <ul class="gs-cluster gs-gap--4 gs-reset-list gs-text--sm" role="list">
      <li><a href="#">Shop</a></li>
      <li><a href="#">Account</a></li>
    </ul>
  </div>
  <gs-breadcrumb>
    <gs-breadcrumb-item href="/">Home</gs-breadcrumb-item>
    <gs-breadcrumb-item>Rain jackets</gs-breadcrumb-item>
  </gs-breadcrumb>
  <strong>Rain jackets</strong>
  <ul class="gs-grid gs-grid--cols-2 gs-gap--2 gs-reset-list" role="list">
    <li class="gs-border gs-rounded--md" style="padding: 0.5rem 0.75rem">Coastal shell</li>
    <li class="gs-border gs-rounded--md" style="padding: 0.5rem 0.75rem">Harbour parka</li>
    <li class="gs-border gs-rounded--md" style="padding: 0.5rem 0.75rem">Deck smock</li>
    <li class="gs-border gs-rounded--md" style="padding: 0.5rem 0.75rem">Light shell</li>
  </ul>
</div>
```

### Marking the current page

When the current page isn't the last item, for example a trail that ends with the section a
search result is in, add `current` to it. Then the last item isn't marked.

```html
<!-- example: authored-current -->
<div
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <div
    class="gs-split gs-align--center"
    style="padding-block-end: 0.75rem; border-block-end: 1px solid var(--gs-color-border-subtle)"
  >
    <strong>Harbourline</strong>
    <ul class="gs-cluster gs-gap--4 gs-reset-list gs-text--sm" role="list">
      <li><a href="#">Guides</a></li>
      <li><a href="#">Support</a></li>
    </ul>
  </div>
  <gs-breadcrumb>
    <gs-breadcrumb-item href="/">Home</gs-breadcrumb-item>
    <gs-breadcrumb-item href="/guides/" current>Guides</gs-breadcrumb-item>
    <gs-breadcrumb-item href="/guides/#theming">Theming</gs-breadcrumb-item>
  </gs-breadcrumb>
  <p class="gs-fg--subtle gs-text--sm">
    Theming is a section of this page; Guides is the page you are on.
  </p>
</div>
```

### Translating the name

The landmark is named "Breadcrumb" in English. Set `label` to tell two breadcrumbs apart on one
page, or to translate one. To translate every Gesso component at once, register a translation (see [Translating Gesso](/localization/)); `label` changes one element.

```html
<!-- example: label -->
<gs-breadcrumb label="Fil d’Ariane">
  <gs-breadcrumb-item href="/fr/">Accueil</gs-breadcrumb-item>
  <gs-breadcrumb-item href="/fr/docs/">Documentation</gs-breadcrumb-item>
  <gs-breadcrumb-item href="/fr/docs/breadcrumb/">Fil d’Ariane</gs-breadcrumb-item>
</gs-breadcrumb>
```

### Long trails

The trail wraps onto more lines when there isn't room; each separator stays with the crumb after
it.

```html
<!-- example: wrap -->
<div
  class="gs-stack gs-gap--3 gs-border gs-rounded--md"
  style="inline-size: 20rem; max-inline-size: 100%; padding: 1rem"
>
  <strong>Harbourline</strong>
  <gs-breadcrumb>
    <gs-breadcrumb-item href="/">Home</gs-breadcrumb-item>
    <gs-breadcrumb-item href="/accessibility/">Accessibility</gs-breadcrumb-item>
    <gs-breadcrumb-item href="/accessibility/keyboard/">Keyboard map</gs-breadcrumb-item>
    <gs-breadcrumb-item href="/accessibility/keyboard/exceptions/">Exceptions</gs-breadcrumb-item>
  </gs-breadcrumb>
  <p class="gs-fg--subtle gs-text--sm">Keys that work differently on this site.</p>
</div>
```

### Theming with tokens

```html
<!-- example: theming -->
<style>
  .roomy-breadcrumb {
    --gs-breadcrumb-gap: 0.75rem;
    --gs-breadcrumb-separator-color: var(--gs-color-border);
  }
</style>
<gs-breadcrumb class="roomy-breadcrumb">
  <gs-breadcrumb-item href="/">Home</gs-breadcrumb-item>
  <gs-breadcrumb-item href="/blog/">Blog</gs-breadcrumb-item>
  <gs-breadcrumb-item>Release notes</gs-breadcrumb-item>
</gs-breadcrumb>
```

Links use the text color, an underline on hover, and a focus ring. Restyle them with the tokens
above, set on `gs-breadcrumb`, or with `::part(link)` and `::part(text)` on the items. Keep
links and the current page at 4.5:1 against the background.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

| Property | Attribute | Type     | Default              | Description                                                         |
| -------- | --------- | -------- | -------------------- | ------------------------------------------------------------------- |
| `label`  | `label`   | `string` | locale: `breadcrumb` | The landmark's name, to translate it or tell two breadcrumbs apart. |

No methods and no events. Children: `<gs-breadcrumb-item>` elements, in order; other
children aren't shown. The component sets `slot="crumb-<n>"` on each item to place it in its list
item.

## API: gs-breadcrumb-item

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
- **Only `<gs-breadcrumb-item>` children are crumbs**; anything else inside isn't shown.
- **No collapsing** of long trails into a "…" menu; they wrap instead.

## Do and don't

- **Do** put it before the main heading, and keep crumb names short and the same as the pages'
  titles.
- **Do** use a different `label` for each breadcrumb when a page has two.
- **Don't** use a breadcrumb as the site's main navigation, or for steps in a process.
- **Don't** add separator characters to the items' text; they'd be read out.
