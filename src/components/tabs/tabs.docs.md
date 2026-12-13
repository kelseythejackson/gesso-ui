# Tabs

`<gs-tabs>` shows one panel at a time, chosen by a row of tabs. It implements the
[WAI-ARIA APG Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/): the tabs form one
tablist that keyboard users enter with a single Tab press and move through with the arrow keys,
and screen readers announce each tab's position and whether it is selected. Put
`<gs-tab>` elements in the `tab` slot and `<gs-tab-panel>` elements in the default slot;
the first tab shows the first panel, and so on.

Specification and design decisions: [`tabs.spec.md`](./tabs.spec.md).

```html
<!-- example: hero -->
<section class="gs-stack gs-gap--3 gs-width--full">
  <div class="gs-stack gs-gap--1">
    <h3 style="margin: 0">Order 1042</h3>
    <span class="gs-fg--subtle gs-text--sm">Placed 2 December · Paid by card</span>
  </div>
  <gs-tabs label="Order 1042">
    <gs-tab slot="tab">Summary</gs-tab>
    <gs-tab slot="tab" selected>Items <span slot="end">(3)</span></gs-tab>
    <gs-tab slot="tab">Delivery</gs-tab>
    <gs-tab-panel><p>3 items, $125.00 with free delivery.</p></gs-tab-panel>
    <gs-tab-panel>
      <ul class="gs-reset-list gs-stack gs-gap--3">
        <li class="gs-split gs-align--center">
          <span class="gs-cluster gs-gap--3 gs-align--center">
            <span
              class="gs-rounded--md"
              style="inline-size: 2.5rem; block-size: 2.5rem; background: var(--gs-color-warning-bg)"
              aria-hidden="true"
            ></span>
            Rain jacket
          </span>
          <span>$89.00</span>
        </li>
        <li class="gs-split gs-align--center">
          <span class="gs-cluster gs-gap--3 gs-align--center">
            <span
              class="gs-rounded--md"
              style="inline-size: 2.5rem; block-size: 2.5rem; background: var(--gs-color-info-bg)"
              aria-hidden="true"
            ></span>
            Wool socks
          </span>
          <span>$14.00</span>
        </li>
        <li class="gs-split gs-align--center">
          <span class="gs-cluster gs-gap--3 gs-align--center">
            <span
              class="gs-rounded--md"
              style="inline-size: 2.5rem; block-size: 2.5rem; background: var(--gs-color-success-bg)"
              aria-hidden="true"
            ></span>
            Water bottle
          </span>
          <span>$22.00</span>
        </li>
      </ul>
    </gs-tab-panel>
    <gs-tab-panel><p>Arrives Thursday by standard post.</p></gs-tab-panel>
  </gs-tabs>
</section>
```

## Usage

With a bundler:

```js
import 'gesso-ui/tabs'; // registers <gs-tabs>, <gs-tab>, and <gs-tab-panel>
```

```html
<gs-tabs label="Product details">
  <gs-tab slot="tab">Overview</gs-tab>
  <gs-tab slot="tab">Specs</gs-tab>
  <gs-tab-panel>About this product.</gs-tab-panel>
  <gs-tab-panel>Size and weight.</gs-tab-panel>
</gs-tabs>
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
<section class="gs-stack gs-gap--3 gs-width--full">
  <div class="gs-stack gs-gap--1">
    <h3 style="margin: 0">Lightweight rain jacket</h3>
    <span>$89.00</span>
  </div>
  <gs-tabs label="Product details">
    <gs-tab slot="tab">Overview</gs-tab>
    <gs-tab slot="tab">Specs</gs-tab>
    <gs-tab slot="tab">Reviews (12)</gs-tab>
    <gs-tab-panel>
      <p>A lightweight jacket for wind and light rain. Packs into its own pocket.</p>
    </gs-tab-panel>
    <gs-tab-panel>
      <p>Weight 280 g. Recycled nylon shell. Taped seams.</p>
    </gs-tab-panel>
    <gs-tab-panel>
      <p>4.6 out of 5, from 12 reviews.</p>
    </gs-tab-panel>
  </gs-tabs>
</section>
```

### Icons and counts

Put icons in a tab's `start` slot and counts in its `end` slot. Hide decorative icons from
screen readers. For a tab that shows only an icon, give it a `label`.

```html
<!-- example: adornments -->
<gs-tabs label="Mail">
  <gs-tab slot="tab">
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
  </gs-tab>
  <gs-tab slot="tab" label="Starred">
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 1.5l2 4.2 4.6.6-3.4 3.2.9 4.5L8 11.8 3.9 14l.9-4.5L1.4 6.3 6 5.7z" />
    </svg>
  </gs-tab>
  <gs-tab-panel><p>Three unread messages.</p></gs-tab-panel>
  <gs-tab-panel><p>No starred messages.</p></gs-tab-panel>
</gs-tabs>
```

### Vertical

`orientation="vertical"` puts the tabs in a column beside the panels; Up and Down move between
them. It suits settings pages with several sections.

```html
<!-- example: vertical -->
<gs-tabs label="Settings" orientation="vertical" class="gs-width--full">
  <gs-tab slot="tab">General</gs-tab>
  <gs-tab slot="tab">Privacy</gs-tab>
  <gs-tab slot="tab">Notifications</gs-tab>
  <gs-tab-panel>
    <div class="gs-stack gs-gap--3">
      <gs-select name="language" label="Language">
        <gs-option selected>English (UK)</gs-option>
        <gs-option>English (US)</gs-option>
        <gs-option>Français</gs-option>
      </gs-select>
      <gs-select name="time-zone" label="Time zone">
        <gs-option selected>London (GMT)</gs-option>
        <gs-option>Paris (CET)</gs-option>
        <gs-option>New York (EST)</gs-option>
      </gs-select>
    </div>
  </gs-tab-panel>
  <gs-tab-panel>
    <gs-switch name="profile-public" label="Show my boat on the berth map"></gs-switch>
  </gs-tab-panel>
  <gs-tab-panel>
    <gs-switch name="tide-alerts" checked label="Tide alerts by email"></gs-switch>
  </gs-tab-panel>
</gs-tabs>
```

### Named by a heading

When the tabs have a visible title, point `labelledby` at it instead of repeating it in `label`.

```html
<!-- example: labelledby -->
<section
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <h3 id="plan-title" style="margin: 0">Choose a plan</h3>
  <gs-tabs labelledby="plan-title">
    <gs-tab slot="tab">Monthly</gs-tab>
    <gs-tab slot="tab" selected>Yearly</gs-tab>
    <gs-tab-panel>
      <div class="gs-stack gs-gap--2">
        <p><span class="gs-text--2xl gs-weight--strong">€9</span> a month</p>
        <p class="gs-fg--subtle">Cancel any time.</p>
        <div><gs-button variant="primary">Choose Monthly</gs-button></div>
      </div>
    </gs-tab-panel>
    <gs-tab-panel>
      <div class="gs-stack gs-gap--2">
        <p><span class="gs-text--2xl gs-weight--strong">€90</span> a year</p>
        <p class="gs-fg--subtle">Two months free compared with monthly.</p>
        <div><gs-button variant="primary">Choose Yearly</gs-button></div>
      </div>
    </gs-tab-panel>
  </gs-tabs>
</section>
```

The second tab starts selected here, because it has `selected`.

### Manual activation

With `activation="manual"`, the arrow keys only move focus; Enter or Space selects. Use it when
showing a panel is slow (for example, it loads data or draws a chart), so people can move past
tabs without waiting.

```html
<!-- example: manual -->
<gs-tabs label="Reports" activation="manual">
  <gs-tab slot="tab">Daily</gs-tab>
  <gs-tab slot="tab">Weekly</gs-tab>
  <gs-tab slot="tab">Monthly</gs-tab>
  <gs-tab-panel><p>Today's sales and visits.</p></gs-tab-panel>
  <gs-tab-panel><p>This week compared with last week.</p></gs-tab-panel>
  <gs-tab-panel><p>This month by day.</p></gs-tab-panel>
</gs-tabs>
```

### Disabled tab

A disabled tab can still be reached with the arrow keys, so people know it exists, but it can't
be selected. Say why somewhere nearby.

```html
<!-- example: disabled -->
<div>
  <gs-tabs label="Order">
    <gs-tab slot="tab">Items</gs-tab>
    <gs-tab slot="tab">Delivery</gs-tab>
    <gs-tab slot="tab" disabled>Invoice</gs-tab>
    <gs-tab-panel><p>Two items in your order.</p></gs-tab-panel>
    <gs-tab-panel><p>Arrives Thursday.</p></gs-tab-panel>
    <gs-tab-panel><p>Available once the order ships.</p></gs-tab-panel>
  </gs-tabs>
  <p style="font-size: 0.875em">The invoice is available once the order ships.</p>
</div>
```

### Theming with tokens

```html
<!-- example: theming-tokens -->
<style>
  .bold-tabs {
    --gs-tab-indicator-width: 2px;
    --gs-tab-padding-inline: 1rem;
    --gs-tabs-gap: 0.5rem;
    --gs-tab-panel-padding: 1.5rem 0.5rem;
  }
</style>
<gs-tabs class="bold-tabs" label="Plans">
  <gs-tab slot="tab">Starter</gs-tab>
  <gs-tab slot="tab">Team</gs-tab>
  <gs-tab-panel><p>One person, unlimited projects.</p></gs-tab-panel>
  <gs-tab-panel><p>Up to ten people.</p></gs-tab-panel>
</gs-tabs>
```

When you change colors, check that both selected and unselected tab text still have at least
4.5:1 against what is behind them (the selected tab's key, and the track), and that the selected
tab's edge (`--gs-tab-indicator-color`) keeps 3:1 against the track (`--gs-tabs-bg`).

### Theming with parts

```html
<!-- example: theming-parts -->
<style>
  .boxed-tabs::part(panels) {
    border: 1px solid var(--gs-color-border-subtle);
    border-block-start: none;
  }
  .boxed-tabs::part(tablist) {
    border-block-end-color: var(--gs-color-border);
  }
</style>
<gs-tabs class="boxed-tabs" label="Account">
  <gs-tab slot="tab">Profile</gs-tab>
  <gs-tab slot="tab">Security</gs-tab>
  <gs-tab-panel><p>Name and photo.</p></gs-tab-panel>
  <gs-tab-panel><p>Password and two-step sign-in.</p></gs-tab-panel>
</gs-tabs>
```

### Listening for changes

`gs-select` fires after the user selects a tab and its panel is shown;
`gs-before-select` fires before, and canceling it keeps the current tab. Selecting in code
(setting a tab's `selected`) fires neither.

You can also veto a selection by canceling the tab's `click` (`event.preventDefault()`), as on
a [Button](/components/button/); a page `click` listener on the tab still reads the old
`selected`. A canceled key (`keydown`) is left to whoever canceled it: the tabs don't move or
select.

```js
const tabs = document.querySelector('gs-tabs');
tabs.addEventListener('gs-select', (event) => {
  console.log('Selected:', event.detail.index, event.detail.tab.textContent.trim());
});
tabs.addEventListener('gs-before-select', (event) => {
  if (formHasUnsavedChanges()) event.preventDefault(); // stay on this tab
});
```

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary for `<gs-tabs>`:

| Property        | Attribute     | Type                         | Default        | Description                                                                                   |
| --------------- | ------------- | ---------------------------- | -------------- | --------------------------------------------------------------------------------------------- |
| `activation`    | `activation`  | `'automatic' \| 'manual'`    | `'automatic'`  | Whether the arrow keys also select. Reflects. An unknown value acts as `automatic` and warns. |
| `orientation`   | `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout and arrow keys. Reflects. An unknown value acts as `horizontal` and warns.             |
| `label`         | `label`       | `string`                     | none           | The tablist's name.                                                                           |
| `labelledby`    | `labelledby`  | `string`                     | none           | ID of a visible element that names the tablist. Wins over `label`.                            |
| `selectedIndex` | none          | `number`                     | read-only      | Index of the selected tab, or -1.                                                             |

Events: `gs-before-select` (cancelable) and `gs-select`, both with
`detail: { tab, index }`.

## API: gs-tab

| Property   | Attribute  | Type      | Default | Description                                      |
| ---------- | ---------- | --------- | ------- | ------------------------------------------------ |
| `selected` | `selected` | `boolean` | `false` | Selects this tab. Reflects.                      |
| `disabled` | `disabled` | `boolean` | `false` | Can be focused but not selected. Reflects.       |
| `label`    | `label`    | `string`  | none    | Name for an icon-only tab; replaces the content. |

## API: gs-tab-panel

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
- **Colors:** the tablist is a track (`--gs-tabs-bg`) and the selected tab a raised key
  (`--gs-tab-bg-selected`); tab text uses the text tokens. Panels paint no background of their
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
