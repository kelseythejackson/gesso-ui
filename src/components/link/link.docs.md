# Link

`<sta-link>` wraps your own `<a href>` and adds what a plain link doesn't do: it tells people
when a link opens a new tab, goes to another site, or downloads a file, and it marks the current
page. It follows the [WAI-ARIA APG Link pattern](https://www.w3.org/WAI/ARIA/apg/patterns/link/),
which recommends a native link. Your `<a>` stays a real link, in the page's own markup, so it works
before (or without) JavaScript, and every browser feature works on it: opening in a new tab, the
context menu, copying the address, history, and visited colors.

Specification and design decisions: [`link.spec.md`](./link.spec.md).

```html
<!-- example: hero -->
<article
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="sta-stack sta-gap--1">
    <strong>Getting started with Harbourline</strong>
    <span class="sta-fg--subtle sta-text--sm">Help center · 4 min read</span>
  </div>
  <p>
    Read the <sta-link><a href="/get-started/">Get started guide</a></sta-link
    >, the
    <sta-link external><a href="https://example.org/harbour-bylaws">harbour bylaws</a></sta-link
    >, and the <sta-link><a href="https://github.com/" target="_blank">release notes</a></sta-link
    >, or get the
    <sta-link file-info="PDF, 2 MB"><a href="/price-list.pdf" download>price list</a></sta-link>
    before you book your first berth.
  </p>
  <p class="sta-fg--subtle sta-text--sm">
    Questions? <sta-link><a href="#">Contact the harbour office</a></sta-link
    >.
  </p>
</article>
```

## Usage

With a bundler:

```js
import 'staple-ui/link'; // registers <sta-link>
```

```html
<p>
  Read the <sta-link><a href="/docs/">documentation</a></sta-link
  >.
</p>
```

- Put exactly one `<a href>` inside. Anything else (no link, or two) gets nothing added, and a
  console warning is logged once per page.
- Write the link as usual: `href`, `target`, `download`, and `rel` are yours. Staple writes only
  `aria-current` (when you set `current`) and a hint at the end of the link (when one applies).

### Link or a plain `<a>`?

- **Links in running text that only need to look like Staple:** the
  [prose utility](/utilities/) (`sta-prose`) already styles plain links with the same colors,
  underline, and focus ring.
- **Links that open a new tab, go to another site, or download a file, or that mark the current
  page:** `<sta-link>`.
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
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="sta-stack sta-gap--1">
    <strong>Welcome aboard, Ada</strong>
    <span class="sta-fg--subtle sta-text--sm">Your account is ready</span>
  </div>
  <p>
    Start with the
    <sta-link><a href="/get-started/">Get started guide</a></sta-link
    >, then <sta-link><a href="#">set up berth alerts</a></sta-link> so you hear when a space opens.
  </p>
  <div><sta-button variant="primary">Book a berth</sta-button></div>
</section>
```

### Opens in a new tab

A link with `target="_blank"` gets an icon and the hint "(opens in a new tab)", read as part of its
name ("Release notes (opens in a new tab)"), so nobody is surprised by the new tab (WCAG technique
G201).

```html
<!-- example: new-tab -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="sta-stack sta-gap--1">
    <strong>What’s new</strong>
    <span class="sta-fg--subtle sta-text--sm">Version 2.4 · 2 December</span>
  </div>
  <p>
    Bookings can now be shared with your crew. See the
    <sta-link><a href="https://github.com/" target="_blank">release notes</a></sta-link> for what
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
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Tide times, Penzance</strong>
  <ul class="sta-reset-list sta-stack sta-gap--2">
    <li class="sta-split sta-align--center">
      <span>Today</span>
      <span class="sta-fg--subtle sta-text--sm">High 06:12 · 4.8 m</span>
      <span>Low 12:31 · 0.9 m</span>
    </li>
    <li class="sta-split sta-align--center">
      <span>Tomorrow</span>
      <span class="sta-fg--subtle sta-text--sm">High 06:58 · 4.7 m</span>
      <span>Low 13:15 · 1.0 m</span>
    </li>
  </ul>
  <p class="sta-fg--subtle sta-text--sm">
    Tide data from the
    <sta-link external><a href="https://www.admiralty.co.uk/">UK Hydrographic Office</a></sta-link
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
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Harbour fees</strong>
  <ul class="sta-reset-list sta-stack sta-gap--2">
    <li class="sta-split sta-align--center">
      <span>Overnight berth, up to 12 m</span>
      <span class="sta-fg--subtle sta-text--sm">$120</span>
    </li>
    <li class="sta-split sta-align--center">
      <span>Shore power, per night</span>
      <span class="sta-fg--subtle sta-text--sm">$8</span>
    </li>
    <li class="sta-split sta-align--center">
      <span>Fuel dock</span>
      <span class="sta-fg--subtle sta-text--sm">Market rate</span>
    </li>
  </ul>
  <p>
    Get the full
    <sta-link file-info="PDF, 2 MB"><a href="/price-list.pdf" download>price list</a></sta-link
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
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="sta-split sta-align--center">
    <strong>Harbourline</strong>
    <nav aria-label="Harbourline">
      <ul class="sta-cluster sta-gap--4 sta-reset-list" role="list">
        <li>
          <sta-link current="auto"><a href="/components/link/">Berths</a></sta-link>
        </li>
        <li>
          <sta-link current="auto"><a href="/components/button/">Services</a></sta-link>
        </li>
        <li>
          <sta-link current="auto"><a href="/components/breadcrumb/">Weather</a></sta-link>
        </li>
        <li>
          <sta-link current="auto"><a href="/components/pagination/">Account</a></sta-link>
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
  await customElements.whenDefined('sta-link');
  for (const link of document.querySelectorAll('nav sta-link[current="auto"]')) {
    link.checkCurrent();
  }
});
```

`current="auto"` ignores the hash, so links that differ only by `#section` all match the same
page; mark those with `current` yourself.

### Translated hints

The hints follow the page's language: register a translation once ([Translating Staple](/localization/)),
or set `new-tab-label`, `external-label`, or `download-label` on one link.

```html
<!-- example: labels -->
<p lang="fr">
  Lisez les
  <sta-link new-tab-label="(s’ouvre dans un nouvel onglet)"
    ><a href="https://github.com/" target="_blank">notes de version</a></sta-link
  >
  ou téléchargez le
  <sta-link download-label="(téléchargement)" file-info="PDF, 2 Mo"
    ><a href="/guide.pdf" download>guide</a></sta-link
  >.
</p>
```

### Server-rendered pages

`<sta-link>` adds its hint inside your `<a>` when it starts. A framework that renders the page on
the server and then hydrates it (React, Vue, Svelte) sees text it didn't render; React then
replaces the server's HTML. Write the hint yourself instead: a last child of the `<a>` marked
`data-sta-link-hint`, which Link uses in place of its own. The `sta-link-hint` utility class gives
it Link's look; put the words in `sta-visually-hidden` so they're read, as part of the link's name,
but not shown.

```html
<!-- example: server-rendered -->
<p>
  Read the
  <sta-link
    ><a href="https://github.com/" target="_blank"
      >release notes<span data-sta-link-hint class="sta-link-hint"
        ><sta-icon name="new-tab"></sta-icon
        ><span class="sta-visually-hidden"> (opens in a new tab)</span></span
      ></a
    ></sta-link
  >
  or get the
  <sta-link
    ><a href="/price-list.pdf" download
      >price list<span data-sta-link-hint class="sta-link-hint"
        ><sta-icon name="download"></sta-icon
        ><span class="sta-visually-hidden"> (download) (PDF, 2 MB)</span></span
      ></a
    ></sta-link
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
    --sta-link-color: #1c43b3;
    --sta-link-color-hover: #111d45;
    --sta-link-underline-thickness: 2px;
    --sta-link-underline-offset: 0.3em;
  }
</style>
<p class="link-themed">
  A <sta-link><a href="/theming/guide/">themed link</a></sta-link> and one that
  <sta-link><a href="https://github.com/" target="_blank">opens a new tab</a></sta-link
  >.
</p>
```

When you change colors, check that links meet 4.5:1 against the background and the focus ring 3:1.

## Keyboard

A `<sta-link>` adds no keys: its link is an ordinary link.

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

| Token                                  | Falls back to                      |
| -------------------------------------- | ---------------------------------- |
| `--sta-link-color`                     | `--sta-color-link`                 |
| `--sta-link-color-visited`             | `--sta-color-link-visited`         |
| `--sta-link-color-hover`               | `--sta-color-link`                 |
| `--sta-link-color-current`             | `--sta-color-text`                 |
| `--sta-link-underline-thickness`       | `--sta-border-width`               |
| `--sta-link-underline-thickness-hover` | `--sta-focus-ring-width`           |
| `--sta-link-underline-offset`          | `--sta-space-1`                    |
| `--sta-link-icon-size`                 | `--sta-size-icon-inline` (0.875em) |
| `--sta-link-icon-gap`                  | `--sta-space-icon-inline` (0.25em) |
| `--sta-link-focus-ring-color`          | `--sta-focus-ring-color`           |
| `--sta-link-focus-ring-width`          | `--sta-focus-ring-width`           |
| `--sta-link-focus-ring-offset`         | `--sta-focus-ring-offset`          |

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

- One `<a href>` per `<sta-link>`.
- A hint you write yourself (`data-sta-link-hint`) is used as written: Link doesn't update it when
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
