# Link

`<gs-link>` wraps your own `<a href>` and adds what a plain link doesn't do: it tells people
when a link opens a new tab, goes to another site, or downloads a file, and it marks the current
page. It follows the [WAI-ARIA APG Link pattern](https://www.w3.org/WAI/ARIA/apg/patterns/link/),
which recommends a native link. Your `<a>` stays a real link, in the page's own markup, so it works
before (or without) JavaScript, and every browser feature works on it: opening in a new tab, the
context menu, copying the address, history, and visited colors.

Specification and design decisions: [`link.spec.md`](./link.spec.md).

```html
<!-- example: hero -->
<article
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="gs-stack gs-gap--1">
    <strong>Getting started with Harbourline</strong>
    <span class="gs-fg--subtle gs-text--sm">Help center · 4 min read</span>
  </div>
  <p>
    Read the <gs-link><a href="/get-started/">Get started guide</a></gs-link
    >, the
    <gs-link external><a href="https://example.org/harbour-bylaws">harbour bylaws</a></gs-link
    >, and the <gs-link><a href="https://github.com/" target="_blank">release notes</a></gs-link
    >, or get the
    <gs-link file-info="PDF, 2 MB"><a href="/price-list.pdf" download>price list</a></gs-link>
    before you book your first berth.
  </p>
  <p class="gs-fg--subtle gs-text--sm">
    Questions? <gs-link><a href="#">Contact the harbour office</a></gs-link
    >.
  </p>
</article>
```

## Usage

With a bundler:

```js
import 'gesso-ui/link'; // registers <gs-link>
```

```html
<p>
  Read the <gs-link><a href="/docs/">documentation</a></gs-link
  >.
</p>
```

- Put exactly one `<a href>` inside. Anything else (no link, or two) gets nothing added, and a
  console warning is logged once per page.
- Write the link as usual: `href`, `target`, `download`, and `rel` are yours. Gesso writes only
  `aria-current` (when you set `current`) and a hint at the end of the link (when one applies).

### Link or a plain `<a>`?

- **Links in running text that only need to look like Gesso:** the
  [prose utility](/utilities/) (`gs-prose`) already styles plain links with the same colors,
  underline, and focus ring.
- **Links that open a new tab, go to another site, or download a file, or that mark the current
  page:** `<gs-link>`.
- **Something that does an action on this page:** a [Button](/components/button/), not a link.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Default

The link color, always underlined, a thicker underline on hover, and a focus ring for the keyboard.
Visited links change color.

```html
<!-- example: default -->
<section
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="gs-stack gs-gap--1">
    <strong>Welcome aboard, Ada</strong>
    <span class="gs-fg--subtle gs-text--sm">Your account is ready</span>
  </div>
  <p>
    Start with the
    <gs-link><a href="/get-started/">Get started guide</a></gs-link
    >, then <gs-link><a href="#">set up berth alerts</a></gs-link> so you hear when a space opens.
  </p>
  <div><gs-button variant="primary">Book a berth</gs-button></div>
</section>
```

### Opens in a new tab

A link with `target="_blank"` gets an icon and the hint "(opens in a new tab)", read as part of its
name ("Release notes (opens in a new tab)"), so nobody is surprised by the new tab (WCAG technique
G201).

```html
<!-- example: new-tab -->
<section
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="gs-stack gs-gap--1">
    <strong>What’s new</strong>
    <span class="gs-fg--subtle gs-text--sm">Version 2.4 · 2 December</span>
  </div>
  <p>
    Bookings can now be shared with your crew. See the
    <gs-link><a href="https://github.com/" target="_blank">release notes</a></gs-link> for what
    changed.
  </p>
</section>
```

### Another site

`external` marks a link to another site with its own icon and the hint "(external site)". It isn't
automatic, since what counts as "another site" is yours to decide.

```html
<!-- example: external -->
<section
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Tide times, Penzance</strong>
  <ul class="gs-reset-list gs-stack gs-gap--2">
    <li class="gs-split gs-align--center">
      <span>Today</span>
      <span class="gs-fg--subtle gs-text--sm">High 06:12 · 4.8 m</span>
      <span>Low 12:31 · 0.9 m</span>
    </li>
    <li class="gs-split gs-align--center">
      <span>Tomorrow</span>
      <span class="gs-fg--subtle gs-text--sm">High 06:58 · 4.7 m</span>
      <span>Low 13:15 · 1.0 m</span>
    </li>
  </ul>
  <p class="gs-fg--subtle gs-text--sm">
    Tide data from the
    <gs-link external><a href="https://www.admiralty.co.uk/">UK Hydrographic Office</a></gs-link
    >.
  </p>
</section>
```

### Downloads

A link with `download` gets a download icon and the hint "(download)". Add `file-info` for the
format and size, which is read after it: "Price list (download) (PDF, 2 MB)".

```html
<!-- example: download -->
<section
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Harbour fees</strong>
  <ul class="gs-reset-list gs-stack gs-gap--2">
    <li class="gs-split gs-align--center">
      <span>Overnight berth, up to 12 m</span>
      <span class="gs-fg--subtle gs-text--sm">$120</span>
    </li>
    <li class="gs-split gs-align--center">
      <span>Shore power, per night</span>
      <span class="gs-fg--subtle gs-text--sm">$8</span>
    </li>
    <li class="gs-split gs-align--center">
      <span>Fuel dock</span>
      <span class="gs-fg--subtle gs-text--sm">Market rate</span>
    </li>
  </ul>
  <p>
    Get the full
    <gs-link file-info="PDF, 2 MB"><a href="/price-list.pdf" download>price list</a></gs-link
    >.
  </p>
</section>
```

The hint is visually hidden. When the size matters to everyone, also show it in the text.

### The current page

`current="page"` marks the link to the page people are on (`aria-current="page"`, the text color
and bold). `current="auto"` does it for you when the link's address is the page's (ignoring a
trailing slash, the query, and the hash), and checks again on Back, Forward, and hash changes.

```html
<!-- example: current -->
<div
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="gs-split gs-align--center">
    <strong>Harbourline</strong>
    <nav aria-label="Harbourline">
      <ul class="gs-cluster gs-gap--4 gs-reset-list" role="list">
        <li>
          <gs-link current="auto"><a href="/components/link/">Berths</a></gs-link>
        </li>
        <li>
          <gs-link current="auto"><a href="/components/button/">Services</a></gs-link>
        </li>
        <li>
          <gs-link current="auto"><a href="/components/breadcrumb/">Weather</a></gs-link>
        </li>
        <li>
          <gs-link current="auto"><a href="/components/pagination/">Account</a></gs-link>
        </li>
      </ul>
    </nav>
  </div>
  <p>24 berths free tonight.</p>
</div>
```

"Berths" points at this page, so it is the current one. `current` also takes `aria-current`'s other values
(`step`, `location`, `date`, `time`, `true`) for steps in a process or a date in a calendar.

### Apps that change the address themselves

An app that changes the address with `history.pushState()` doesn't fire an event, so call
`checkCurrent()` on its links after it navigates. In your router (not runnable on this page, since
it would change this page's address):

```js
router.afterEach(async () => {
  await customElements.whenDefined('gs-link');
  for (const link of document.querySelectorAll('nav gs-link[current="auto"]')) {
    link.checkCurrent();
  }
});
```

`current="auto"` ignores the hash, so links that differ only by `#section` all match the same
page; mark those with `current` yourself.

### Translated hints

The hints follow the page's language: register a translation once ([Translating Gesso](/localization/)),
or set `new-tab-label`, `external-label`, or `download-label` on one link.

```html
<!-- example: labels -->
<p lang="fr">
  Lisez les
  <gs-link new-tab-label="(s’ouvre dans un nouvel onglet)"
    ><a href="https://github.com/" target="_blank">notes de version</a></gs-link
  >
  ou téléchargez le
  <gs-link download-label="(téléchargement)" file-info="PDF, 2 Mo"
    ><a href="/guide.pdf" download>guide</a></gs-link
  >.
</p>
```

### Server-rendered pages

`<gs-link>` adds its hint inside your `<a>` when it starts. A framework that renders the page on
the server and then hydrates it (React, Vue, Svelte) sees text it didn't render; React then
replaces the server's HTML. Write the hint yourself instead: a last child of the `<a>` marked
`data-gs-link-hint`, which Link uses in place of its own. The `gs-link-hint` utility class gives
it Link's look; put the words in `gs-visually-hidden` so they're read, as part of the link's name,
but not shown.

```html
<!-- example: server-rendered -->
<p>
  Read the
  <gs-link
    ><a href="https://github.com/" target="_blank"
      >release notes<span data-gs-link-hint class="gs-link-hint"
        ><gs-icon name="new-tab"></gs-icon
        ><span class="gs-visually-hidden"> (opens in a new tab)</span></span
      ></a
    ></gs-link
  >
  or get the
  <gs-link
    ><a href="/price-list.pdf" download
      >price list<span data-gs-link-hint class="gs-link-hint"
        ><gs-icon name="download"></gs-icon
        ><span class="gs-visually-hidden"> (download) (PDF, 2 MB)</span></span
      ></a
    ></gs-link
  >.
</p>
```

Use the icon that matches: `new-tab`, `external`, or `download`. Link doesn't check what your hint
says, so keep it in step with `target`, `external`, and `download`, and translate it with the page.

### Themed

Set component tokens on the link or any ancestor.

```html
<!-- example: themed -->
<style>
  .link-themed {
    --gs-link-color: #1c43b3;
    --gs-link-color-hover: #111d45;
    --gs-link-underline-thickness: 2px;
    --gs-link-underline-offset: 0.3em;
  }
</style>
<p class="link-themed">
  A <gs-link><a href="/theming/guide/">themed link</a></gs-link> and one that
  <gs-link><a href="https://github.com/" target="_blank">opens a new tab</a></gs-link
  >.
</p>
```

When you change colors, check that links meet 4.5:1 against the background and the focus ring 3:1.

## Keyboard

A `<gs-link>` adds no keys: its link is an ordinary link.

| Key                                  | Action                                                           |
| ------------------------------------ | ---------------------------------------------------------------- |
| Tab                                  | To the link (Safari: with "Press Tab to highlight each item" on) |
| Enter                                | Follows the link                                                 |
| Shift + F10, or the context menu key | The browser's link menu                                          |

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the complete
reference. Summary:

| Property        | Attribute        | Type                                                                     | Default                 | Description                                                                        |
| --------------- | ---------------- | ------------------------------------------------------------------------ | ----------------------- | ---------------------------------------------------------------------------------- |
| `current`       | `current`        | `'page' \| 'step' \| 'location' \| 'date' \| 'time' \| 'true' \| 'auto'` | none                    | Sets `aria-current` on the link; `auto` sets `page` when it's this page. Reflects. |
| `external`      | `external`       | `boolean`                                                                | `false`                 | The link goes to another site. Reflects.                                           |
| `fileInfo`      | `file-info`      | `string`                                                                 | none                    | Download details read after the download hint, such as "PDF, 2 MB".                |
| `newTabLabel`   | `new-tab-label`  | `string`                                                                 | locale: `opensInNewTab` | The new-tab hint.                                                                  |
| `externalLabel` | `external-label` | `string`                                                                 | locale: `externalSite`  | The external hint.                                                                 |
| `downloadLabel` | `download-label` | `string`                                                                 | locale: `download`      | The download hint.                                                                 |
| `link`          | none             | `HTMLAnchorElement \| null`                                              | n/a                     | Read-only: your `<a>`, or `null` without exactly one.                              |

Method: `checkCurrent()` checks `current="auto"` again (for apps that use `pushState`).

Events: none of its own. The link's `click`, `focus`, and `keydown` are the native ones.

Slot: the default slot holds your `<a href>`. Part: `base` (the inline wrapper).

### CSS custom properties

| Token                                 | Falls back to                     |
| ------------------------------------- | --------------------------------- |
| `--gs-link-color`                     | `--gs-color-link`                 |
| `--gs-link-color-visited`             | `--gs-color-link-visited`         |
| `--gs-link-color-hover`               | `--gs-color-link`                 |
| `--gs-link-color-current`             | `--gs-color-text`                 |
| `--gs-link-underline-thickness`       | `--gs-border-width`               |
| `--gs-link-underline-thickness-hover` | `--gs-focus-ring-width`           |
| `--gs-link-underline-offset`          | `--gs-space-1`                    |
| `--gs-link-icon-size`                 | `--gs-size-icon-inline` (0.875em) |
| `--gs-link-icon-gap`                  | `--gs-space-icon-inline` (0.25em) |
| `--gs-link-focus-ring-color`          | `--gs-focus-ring-color`           |
| `--gs-link-focus-ring-width`          | `--gs-focus-ring-width`           |
| `--gs-link-focus-ring-offset`         | `--gs-focus-ring-offset`          |

Your page's own CSS for the `<a>` wins over these styles.

## Accessibility notes

- **Native link:** the role, name, keys, and browser features are the `<a>`'s own. It's in the
  page's links list (and `document.links`) and works before scripts load.
- **Hints:** the new-tab, external, and download hints are text inside the link, visually hidden,
  so they're part of the link's name in every screen reader, including links lists. The icons are
  hidden from screen readers.
- **Current page:** `aria-current` is set on your `<a>` only while `current` applies, and removed
  after. An `aria-current` you write yourself, with no `current`, is left alone.
- **Not color alone:** links are always underlined; the current page's link is also bold.
- **Forced colors:** links use the system link and visited colors, and the focus ring the text
  color.

## Known limits

- One `<a href>` per `<gs-link>`.
- A hint you write yourself (`data-gs-link-hint`) is used as written: Link doesn't update it when
  `target`, `external`, `download`, or the page's language changes.
- The underline stops before the icon.
- `current="auto"` compares the address only; for "this section" matching (a parent page of the
  current one), set `current` yourself.
- Changing the page's direction after the link renders mirrors the arrows only on the next change
  to the link, or after `checkCurrent()`.

## Do and don't

| Do                                                                         | Don't                                              |
| -------------------------------------------------------------------------- | -------------------------------------------------- |
| Write link text that makes sense on its own ("Release notes").             | Write "click here" or "read more".                 |
| Let `target="_blank"` add its hint, or avoid new tabs where you can.       | Open new tabs without telling people.              |
| Add `file-info` to downloads, and show the size in text when it matters.   | Start a large download without warning.            |
| Use `current="auto"` in navigation, or `current="page"` when you know it.  | Mark the current page with color only.             |
| Register a translation, or set the label attributes, on non-English pages. | Leave English hints on a page in another language. |
| Use a Button for actions on this page.                                     | Use a link to open a dialog or submit a form.      |
