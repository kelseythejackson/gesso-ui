# Tabs

`<sta-tabs>` shows one panel at a time, chosen by a row of tabs. It implements the
[WAI-ARIA APG Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/): the tabs form one
tablist that keyboard users enter with a single Tab press and move through with the arrow keys,
and screen readers announce each tab's position and whether it is selected. Put
`<sta-tab>` elements in the `tab` slot and `<sta-tab-panel>` elements in the default slot;
the first tab shows the first panel, and so on.

Specification and design decisions: [`tabs.spec.md`](./tabs.spec.md).

```html
<!-- example: hero -->
<section class="sta-stack sta-gap--3 sta-width--full">
  <div class="sta-stack sta-gap--1">
    <h3 style="margin: 0">Order 1042</h3>
    <span class="sta-fg--subtle sta-text--sm">Placed 2 December · Paid by card</span>
  </div>
  <sta-tabs label="Order 1042">
    <sta-tab slot="tab">Summary</sta-tab>
    <sta-tab slot="tab" selected>Items <span slot="end">(3)</span></sta-tab>
    <sta-tab slot="tab">Delivery</sta-tab>
    <sta-tab-panel><p>3 items, $125.00 with free delivery.</p></sta-tab-panel>
    <sta-tab-panel>
      <ul class="sta-reset-list sta-stack sta-gap--3">
        <li class="sta-split sta-align--center">
          <span class="sta-cluster sta-gap--3 sta-align--center">
            <span
              class="sta-rounded--md"
              style="inline-size: 2.5rem; block-size: 2.5rem; background: var(--sta-color-warning-bg)"
              aria-hidden="true"
            ></span>
            Rain jacket
          </span>
          <span>$89.00</span>
        </li>
        <li class="sta-split sta-align--center">
          <span class="sta-cluster sta-gap--3 sta-align--center">
            <span
              class="sta-rounded--md"
              style="inline-size: 2.5rem; block-size: 2.5rem; background: var(--sta-color-info-bg)"
              aria-hidden="true"
            ></span>
            Wool socks
          </span>
          <span>$14.00</span>
        </li>
        <li class="sta-split sta-align--center">
          <span class="sta-cluster sta-gap--3 sta-align--center">
            <span
              class="sta-rounded--md"
              style="inline-size: 2.5rem; block-size: 2.5rem; background: var(--sta-color-success-bg)"
              aria-hidden="true"
            ></span>
            Water bottle
          </span>
          <span>$22.00</span>
        </li>
      </ul>
    </sta-tab-panel>
    <sta-tab-panel><p>Arrives Thursday by standard post.</p></sta-tab-panel>
  </sta-tabs>
</section>
```

## Usage

With a bundler:

```js
import 'staple-ui/tabs'; // registers <sta-tabs>, <sta-tab>, and <sta-tab-panel>
```

```html
<sta-tabs label="Product details">
  <sta-tab slot="tab">Overview</sta-tab>
  <sta-tab slot="tab">Specs</sta-tab>
  <sta-tab-panel>About this product.</sta-tab-panel>
  <sta-tab-panel>Size and weight.</sta-tab-panel>
</sta-tabs>
```

Name the set with `label`, or with `labelledby` pointing at a visible heading. Tabs and panels
pair by order. The first tab is selected unless you mark another with `selected`.

### Tabs or Accordion?

- **Tabs** suit a few related views of one thing, where people look at one at a time: a
  product's overview, specs, and reviews. The tab names should be short enough to fit in a row.
- **[Accordion](/components/accordion/)** suits many sections, long titles, narrow screens, or
  content people want to compare, because several sections can be open at once.
- If people need to see all the content at once, use neither: headings and plain sections are
  easier to scan, search, and print.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Tabs

The arrow keys move between tabs and select them; Tab moves on to the panel.

```html
<!-- example: default -->
<section class="sta-stack sta-gap--3 sta-width--full">
  <div class="sta-stack sta-gap--1">
    <h3 style="margin: 0">Lightweight rain jacket</h3>
    <span>$89.00</span>
  </div>
  <sta-tabs label="Product details">
    <sta-tab slot="tab">Overview</sta-tab>
    <sta-tab slot="tab">Specs</sta-tab>
    <sta-tab slot="tab">Reviews (12)</sta-tab>
    <sta-tab-panel>
      <p>A lightweight jacket for wind and light rain. Packs into its own pocket.</p>
    </sta-tab-panel>
    <sta-tab-panel>
      <p>Weight 280 g. Recycled nylon shell. Taped seams.</p>
    </sta-tab-panel>
    <sta-tab-panel>
      <p>4.6 out of 5, from 12 reviews.</p>
    </sta-tab-panel>
  </sta-tabs>
</section>
```

### Icons and counts

Put icons in a tab's `start` slot and counts in its `end` slot. Hide decorative icons from
screen readers. For a tab that shows only an icon, give it a `label`.

```html
<!-- example: adornments -->
<sta-tabs label="Mail">
  <sta-tab slot="tab">
    <svg
      slot="start"
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
    >
      <path d="M2 3h12v10H2zM3 4v1l5 3 5-3V4z" />
    </svg>
    Inbox
    <span slot="end">(3)</span>
  </sta-tab>
  <sta-tab slot="tab" label="Starred">
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 1.5l2 4.2 4.6.6-3.4 3.2.9 4.5L8 11.8 3.9 14l.9-4.5L1.4 6.3 6 5.7z" />
    </svg>
  </sta-tab>
  <sta-tab-panel><p>Three unread messages.</p></sta-tab-panel>
  <sta-tab-panel><p>No starred messages.</p></sta-tab-panel>
</sta-tabs>
```

### Vertical

`orientation="vertical"` puts the tabs in a column beside the panels; Up and Down move between
them. It suits settings pages with several sections.

```html
<!-- example: vertical -->
<sta-tabs label="Settings" orientation="vertical" class="sta-width--full">
  <sta-tab slot="tab">General</sta-tab>
  <sta-tab slot="tab">Privacy</sta-tab>
  <sta-tab slot="tab">Notifications</sta-tab>
  <sta-tab-panel>
    <div class="sta-stack sta-gap--3">
      <sta-select name="language" label="Language">
        <sta-option selected>English (UK)</sta-option>
        <sta-option>English (US)</sta-option>
        <sta-option>Français</sta-option>
      </sta-select>
      <sta-select name="time-zone" label="Time zone">
        <sta-option selected>London (GMT)</sta-option>
        <sta-option>Paris (CET)</sta-option>
        <sta-option>New York (EST)</sta-option>
      </sta-select>
    </div>
  </sta-tab-panel>
  <sta-tab-panel>
    <sta-switch name="profile-public" label="Show my boat on the berth map"></sta-switch>
  </sta-tab-panel>
  <sta-tab-panel>
    <sta-switch name="tide-alerts" checked label="Tide alerts by email"></sta-switch>
  </sta-tab-panel>
</sta-tabs>
```

### Named by a heading

When the tabs have a visible title, point `labelledby` at it instead of repeating it in `label`.

```html
<!-- example: labelledby -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <h3 id="plan-title" style="margin: 0">Choose a plan</h3>
  <sta-tabs labelledby="plan-title">
    <sta-tab slot="tab">Monthly</sta-tab>
    <sta-tab slot="tab" selected>Yearly</sta-tab>
    <sta-tab-panel>
      <div class="sta-stack sta-gap--2">
        <p><span class="sta-text--2xl sta-weight--strong">€9</span> a month</p>
        <p class="sta-fg--subtle">Cancel any time.</p>
        <div><sta-button variant="primary">Choose Monthly</sta-button></div>
      </div>
    </sta-tab-panel>
    <sta-tab-panel>
      <div class="sta-stack sta-gap--2">
        <p><span class="sta-text--2xl sta-weight--strong">€90</span> a year</p>
        <p class="sta-fg--subtle">Two months free compared with monthly.</p>
        <div><sta-button variant="primary">Choose Yearly</sta-button></div>
      </div>
    </sta-tab-panel>
  </sta-tabs>
</section>
```

The second tab starts selected here, because it has `selected`.

### Manual activation

With `activation="manual"`, the arrow keys only move focus; Enter or Space selects. Use it when
showing a panel is slow (for example, it loads data or draws a chart), so people can move past
tabs without waiting.

```html
<!-- example: manual -->
<sta-tabs label="Reports" activation="manual">
  <sta-tab slot="tab">Daily</sta-tab>
  <sta-tab slot="tab">Weekly</sta-tab>
  <sta-tab slot="tab">Monthly</sta-tab>
  <sta-tab-panel><p>Today's sales and visits.</p></sta-tab-panel>
  <sta-tab-panel><p>This week compared with last week.</p></sta-tab-panel>
  <sta-tab-panel><p>This month by day.</p></sta-tab-panel>
</sta-tabs>
```

### Disabled tab

A disabled tab can still be reached with the arrow keys, so people know it exists, but it can't
be selected. Say why somewhere nearby.

```html
<!-- example: disabled -->
<div>
  <sta-tabs label="Order">
    <sta-tab slot="tab">Items</sta-tab>
    <sta-tab slot="tab">Delivery</sta-tab>
    <sta-tab slot="tab" disabled>Invoice</sta-tab>
    <sta-tab-panel><p>Two items in your order.</p></sta-tab-panel>
    <sta-tab-panel><p>Arrives Thursday.</p></sta-tab-panel>
    <sta-tab-panel><p>Available once the order ships.</p></sta-tab-panel>
  </sta-tabs>
  <p style="font-size: 0.875em">The invoice is available once the order ships.</p>
</div>
```

### Theming with tokens

```html
<!-- example: theming-tokens -->
<style>
  .bold-tabs {
    --sta-tab-indicator-width: 2px;
    --sta-tab-padding-inline: 1rem;
    --sta-tabs-gap: 0.5rem;
    --sta-tab-panel-padding: 1.5rem 0.5rem;
  }
</style>
<sta-tabs class="bold-tabs" label="Plans">
  <sta-tab slot="tab">Starter</sta-tab>
  <sta-tab slot="tab">Team</sta-tab>
  <sta-tab-panel><p>One person, unlimited projects.</p></sta-tab-panel>
  <sta-tab-panel><p>Up to ten people.</p></sta-tab-panel>
</sta-tabs>
```

When you change colors, check that both selected and unselected tab text still have at least
4.5:1 against what is behind them (the selected tab's key, and the track), and that the selected
tab's edge (`--sta-tab-indicator-color`) keeps 3:1 against the track (`--sta-tabs-bg`).

### Theming with parts

```html
<!-- example: theming-parts -->
<style>
  .boxed-tabs::part(panels) {
    border: 1px solid var(--sta-color-border-subtle);
    border-block-start: none;
  }
  .boxed-tabs::part(tablist) {
    border-block-end-color: var(--sta-color-border);
  }
</style>
<sta-tabs class="boxed-tabs" label="Account">
  <sta-tab slot="tab">Profile</sta-tab>
  <sta-tab slot="tab">Security</sta-tab>
  <sta-tab-panel><p>Name and photo.</p></sta-tab-panel>
  <sta-tab-panel><p>Password and two-step sign-in.</p></sta-tab-panel>
</sta-tabs>
```

### Listening for changes

`sta-select` fires after the user selects a tab and its panel is shown;
`sta-before-select` fires before, and canceling it keeps the current tab. Selecting in code
(setting a tab's `selected`) fires neither.

You can also veto a selection by canceling the tab's `click` (`event.preventDefault()`), as on
a [Button](/components/button/); a page `click` listener on the tab still reads the old
`selected`. A canceled key (`keydown`) is left to whoever canceled it: the tabs don't move or
select.

```js
const tabs = document.querySelector('sta-tabs');
tabs.addEventListener('sta-select', (event) => {
  console.log('Selected:', event.detail.index, event.detail.tab.textContent.trim());
});
tabs.addEventListener('sta-before-select', (event) => {
  if (formHasUnsavedChanges()) event.preventDefault(); // stay on this tab
});
```

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary for `<sta-tabs>`:

| Property        | Attribute     | Type                         | Default        | Description                                                                                   |
| --------------- | ------------- | ---------------------------- | -------------- | --------------------------------------------------------------------------------------------- |
| `activation`    | `activation`  | `'automatic' \| 'manual'`    | `'automatic'`  | Whether the arrow keys also select. Reflects. An unknown value acts as `automatic` and warns. |
| `orientation`   | `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout and arrow keys. Reflects. An unknown value acts as `horizontal` and warns.             |
| `label`         | `label`       | `string`                     | none           | The tablist's name.                                                                           |
| `labelledby`    | `labelledby`  | `string`                     | none           | ID of a visible element that names the tablist. Wins over `label`.                            |
| `selectedIndex` | none          | `number`                     | read-only      | Index of the selected tab, or -1.                                                             |

Events: `sta-before-select` (cancelable) and `sta-select`, both with
`detail: { tab, index }`.

## API: sta-tab

| Property   | Attribute  | Type      | Default | Description                                      |
| ---------- | ---------- | --------- | ------- | ------------------------------------------------ |
| `selected` | `selected` | `boolean` | `false` | Selects this tab. Reflects.                      |
| `disabled` | `disabled` | `boolean` | `false` | Can be focused but not selected. Reflects.       |
| `label`    | `label`    | `string`  | none    | Name for an icon-only tab; replaces the content. |

## API: sta-tab-panel

No properties. The default slot holds the panel's content.

## Accessibility notes

- **Name the set.** Use `label`, or `labelledby` pointing at a visible heading, so screen readers
  say what the tabs are for. The console warns once when a tablist has no name.
- **One Tab stop.** Tab enters the tablist at the selected tab; the arrow keys move between tabs
  (Up and Down when vertical); Home and End go to the first and last. Tab again moves to the
  panel, which is focusable so people can reach its text even when it has no links.
- **Automatic or manual.** By default the arrow keys also select, which is right when panels
  appear instantly, as they do when their content is already on the page. Use
  `activation="manual"` when showing a panel takes time.
- **Selection is shown by shape and darker text**, not by color alone: the tabs sit on a track,
  and the selected tab is a raised key with an edge at 3:1 against the track. In Windows Contrast
  themes the edge is 2px in the system highlight color.
- **Right-to-left:** the tabs start on the right and the arrow keys follow the reading
  direction.
- **Disabled tabs** stay reachable with the arrow keys and are announced as unavailable. Say
  nearby why they can't be selected.
- **Hidden panels are not rendered:** screen readers and Tab skip them, and the browser's
  find-in-page doesn't search them. Fields in hidden panels are still submitted with their form,
  so make sure people can see and fix any field that fails validation.
- **Removing a tab** that has focus moves focus to the tab that replaces it. If you remove the
  last tab, move focus somewhere sensible first.
- **Colors:** the tablist is a track (`--sta-tabs-bg`) and the selected tab a raised key
  (`--sta-tab-bg-selected`); tab text uses the text tokens. Panels paint no background of their
  own: they use the page's background and text color, like text does.
- **Safari:** with default settings Safari leaves links out of the Tab order, so Tab may skip a
  panel's links there. The tabs and panels themselves are always reachable.

## Known limits

- **Pairing is by order.** Keep tabs and panels in the same order; an extra tab or panel is left
  unlinked, and the console warns once.
- **No closable tabs** (Delete key) and no tabs with popup menus.
- **`labelledby` is read when it or the tabs change.** If the heading it points to is added to
  the page later, set `labelledby` again after adding it.
- **A stopped tab click selects nothing.** A `click` whose propagation a page stops on the tab
  never reaches the tabs, so nothing is selected or fired. (A stopped click on a Button still
  acts, a moment later; there the action belongs to the clicked element.) A `window` click
  listener added after the tabs' runs too late to cancel a selection.
- **Find-in-page can't open a hidden panel**, unlike [Disclosure](/components/disclosure/) and
  Accordion sections.

## Do and don't

- **Do** name every set of tabs.
- **Do** keep tab names short, and keep the tabs and panels in the same order.
- **Do** use manual activation when panels are slow to show.
- **Don't** use tabs for steps in a process (use a form with clear steps instead) or for site
  navigation (use links).
- **Don't** put links, buttons, or other controls inside a tab.
- **Don't** hide content people need to compare at the same time; use an accordion or plain
  sections.
