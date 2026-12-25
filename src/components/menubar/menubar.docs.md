# Menubar

`<sta-menubar>` is a persistent bar of menus, like the File / Edit / View bar of a desktop
application. Its items open menus (`<sta-menu>`), and items in a menu can open submenus. It
implements the [WAI-ARIA APG Menu and Menubar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/)
with Menu Button's items (`<sta-menu-item>`, `<sta-menu-group>`): one Tab stop, arrow keys
across the bar and through the menus, type-ahead, and checkbox and radio items.

Specification and design decisions: [`menubar.spec.md`](./menubar.spec.md).

```html
<!-- example: hero -->
<div class="sta-stack sta-gap--2 sta-width--full">
  <sta-menubar label="Editor">
    <sta-menu-item>File</sta-menu-item>
    <sta-menu>
      <sta-menu-item>New</sta-menu-item>
      <sta-menu-item>Open…</sta-menu-item>
      <hr />
      <sta-menu-item>Export as PDF…</sta-menu-item>
    </sta-menu>
    <sta-menu-item>Edit</sta-menu-item>
    <sta-menu>
      <sta-menu-item>Undo<span slot="end">Ctrl+Z</span></sta-menu-item>
      <sta-menu-item>Redo<span slot="end">Ctrl+Y</span></sta-menu-item>
      <hr />
      <sta-menu-item>Cut<span slot="end">Ctrl+X</span></sta-menu-item>
      <sta-menu-item>Copy<span slot="end">Ctrl+C</span></sta-menu-item>
      <sta-menu-item>Paste<span slot="end">Ctrl+V</span></sta-menu-item>
    </sta-menu>
    <sta-menu-item>View</sta-menu-item>
    <sta-menu>
      <sta-menu-item type="checkbox" checked>Ruler</sta-menu-item>
      <sta-menu-item type="checkbox">Word count</sta-menu-item>
    </sta-menu>
    <sta-menu-item>Help</sta-menu-item>
  </sta-menubar>
  <div class="sta-stack sta-gap--2 sta-border sta-rounded--md" style="padding: 1rem 1.25rem">
    <strong>Arrival notes</strong>
    <p style="margin: 0">
      Visitors’ berths are on the west pontoon. Check in at the harbour office before 18:00.
    </p>
    <p style="margin: 0">
      Fresh water and shore power are at every berth; showers are by the office.
    </p>
    <p style="margin: 0">Quiet hours are 22:00 to 07:00.</p>
  </div>
</div>
```

## Usage

With a bundler:

```js
import 'staple-ui/menubar'; // registers <sta-menubar>, <sta-menu>, and the menu items
```

```html
<sta-menubar label="Editor">
  <sta-menu-item>File</sta-menu-item>
  <sta-menu>
    <sta-menu-item>New</sta-menu-item>
    <sta-menu-item>Open…</sta-menu-item>
  </sta-menu>
  <sta-menu-item>Edit</sta-menu-item>
  <sta-menu>
    <sta-menu-item>Undo</sta-menu-item>
    <sta-menu-item>Redo</sta-menu-item>
  </sta-menu>
</sta-menubar>
```

An item opens a menu when the **next element** is a `<sta-menu>`; inside a menu, the same
rule makes a submenu. Listen for `sta-select` on the menubar to act on the item chosen. Name the
menubar with `label`, or point `labelledby` at a visible heading.

### Menubar or something else?

- **Menubar** for an application's commands, grouped into a few menus that stay in view: an editor,
  a drawing tool, a data app.
- **A [Menu Button](/components/menu-button/)** for one menu of actions.
- **A [Toolbar](/components/toolbar/)** for controls used often, shown directly rather than in
  menus.
- **A [Disclosure](/components/disclosure/) with a list of links** for site navigation. APG warns
  against menubars there: they need keys most sites' visitors don't expect, and their items aren't
  links.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### An editor menubar

Shortcut hints go in an item's `end` slot (set `keyshortcuts` when the shortcut really works, so
it's announced). End a label with "…" when the item opens a dialog. Separate groups with `<hr>`.

```html
<!-- example: default -->
<sta-menubar label="Editor">
  <sta-menu-item>File</sta-menu-item>
  <sta-menu>
    <sta-menu-item keyshortcuts="Control+N">New<span slot="end">Ctrl+N</span></sta-menu-item>
    <sta-menu-item keyshortcuts="Control+O">Open…<span slot="end">Ctrl+O</span></sta-menu-item>
    <hr />
    <sta-menu-item>Export as PDF…</sta-menu-item>
  </sta-menu>
  <sta-menu-item>Edit</sta-menu-item>
  <sta-menu>
    <sta-menu-item>Undo</sta-menu-item>
    <sta-menu-item>Redo</sta-menu-item>
    <hr />
    <sta-menu-item>Cut</sta-menu-item>
    <sta-menu-item>Copy</sta-menu-item>
    <sta-menu-item>Paste</sta-menu-item>
  </sta-menu>
  <sta-menu-item>Help</sta-menu-item>
</sta-menubar>
```

### Submenus

A `<sta-menu>` after an item in a menu is a submenu: Right Arrow (Left in right-to-left) or
hovering opens it, Left or Escape closes it.

```html
<!-- example: submenus -->
<div class="sta-stack sta-gap--2 sta-width--full">
  <sta-menubar label="Document">
    <sta-menu-item>File</sta-menu-item>
    <sta-menu>
      <sta-menu-item>New</sta-menu-item>
      <sta-menu-item>Open recent</sta-menu-item>
      <sta-menu>
        <sta-menu-item>Q3 harbour report.pdf</sta-menu-item>
        <sta-menu-item>Berth plan.xlsx</sta-menu-item>
        <sta-menu-item>Crew list.docx</sta-menu-item>
      </sta-menu>
      <sta-menu-item>Share</sta-menu-item>
      <sta-menu>
        <sta-menu-item>Copy link</sta-menu-item>
        <sta-menu-item>Email…</sta-menu-item>
      </sta-menu>
      <hr />
      <sta-menu-item>Export as PDF…</sta-menu-item>
    </sta-menu>
    <sta-menu-item>Edit</sta-menu-item>
    <sta-menu>
      <sta-menu-item>Undo</sta-menu-item>
      <sta-menu-item>Redo</sta-menu-item>
    </sta-menu>
    <sta-menu-item>View</sta-menu-item>
    <sta-menu>
      <sta-menu-item type="checkbox" checked>Ruler</sta-menu-item>
    </sta-menu>
  </sta-menubar>
  <div class="sta-stack sta-gap--2 sta-border sta-rounded--md" style="padding: 1rem 1.25rem">
    <strong>Q3 harbour report</strong>
    <p style="margin: 0">
      Berth occupancy rose to 86% over the summer, with visitor nights up 12% on last year.
    </p>
  </div>
</div>
```

### Checkbox and radio items

As in Menu Button: `type="checkbox"` toggles, `type="radio"` checks one in its group. Space toggles
without closing the menu; Enter or a click toggles and closes it.

```html
<!-- example: checkable -->
<style>
  .chart {
    display: block;
    inline-size: 100%;
    block-size: auto;
    background: var(--sta-color-info-bg);
  }
  .chart .grid {
    display: none;
    stroke: var(--sta-color-info-border);
  }
  .chart.show-grid .grid {
    display: inline;
  }
</style>
<div class="sta-stack sta-gap--2 sta-width--full">
  <sta-menubar id="viewer-menu" label="Viewer">
    <sta-menu-item>View</sta-menu-item>
    <sta-menu>
      <sta-menu-item type="checkbox" value="ruler" checked>Ruler</sta-menu-item>
      <sta-menu-item type="checkbox" value="grid" checked>Grid</sta-menu-item>
      <sta-menu-group label="Zoom">
        <sta-menu-item type="radio" value="50%">50%</sta-menu-item>
        <sta-menu-item type="radio" value="100%" checked>100%</sta-menu-item>
        <sta-menu-item type="radio" value="200%">200%</sta-menu-item>
      </sta-menu-group>
    </sta-menu>
  </sta-menubar>
  <figure class="sta-stack sta-gap--1" style="margin: 0">
    <svg
      id="harbour-chart"
      class="chart show-grid sta-rounded--md"
      viewBox="0 0 320 140"
      role="img"
      aria-label="Chart of Westhaven harbour: two breakwaters around the moorings"
    >
      <g class="grid" stroke-width="0.5">
        <path d="M40 0v140M80 0v140M120 0v140M160 0v140M200 0v140M240 0v140M280 0v140" />
        <path d="M0 35h320M0 70h320M0 105h320" />
      </g>
      <path d="M0 140V95q60-10 90 0L90 140z" fill="var(--sta-color-success-border)" />
      <path d="M320 140V80q-70 0-110 25l0 35z" fill="var(--sta-color-success-border)" />
      <path d="M90 100h50M210 105h-40" stroke="var(--sta-color-text)" stroke-width="3" />
    </svg>
    <figcaption id="chart-caption" class="sta-fg--subtle sta-text--sm">
      Harbour chart · 100%
    </figcaption>
  </figure>
</div>
<script>
  document.querySelector('#viewer-menu').addEventListener('sta-select', (event) => {
    const { value, checked } = event.detail;
    if (value === 'grid')
      document.querySelector('#harbour-chart').classList.toggle('show-grid', checked);
    if (value.endsWith('%') && checked)
      document.querySelector('#chart-caption').textContent = `Harbour chart · ${value}`;
  });
</script>
```

### Reacting to a choice

`sta-select` fires on the menubar after an item is activated, with the item, its `value`, and
its `checked` state. Items that open a menu never fire it.

```html
<!-- example: events -->
<sta-menubar id="app-menu" label="App">
  <sta-menu-item>Theme</sta-menu-item>
  <sta-menu>
    <sta-menu-item type="radio" value="light" checked>Light</sta-menu-item>
    <sta-menu-item type="radio" value="dark">Dark</sta-menu-item>
  </sta-menu>
  <sta-menu-item value="about">About</sta-menu-item>
</sta-menubar>
<p id="app-menu-status">Choose something.</p>
<script>
  {
    const bar = document.querySelector('#app-menu');
    bar.addEventListener('sta-select', (event) => {
      document.querySelector('#app-menu-status').textContent = `Chose: ${event.detail.value}`;
    });
  }
</script>
```

### Disabled items

Disabled items stay in the arrow-key order, so people know they exist, but can't be activated; a
disabled menubar item doesn't open its menu.

```html
<!-- example: disabled -->
<sta-menubar label="Editor">
  <sta-menu-item>Edit</sta-menu-item>
  <sta-menu>
    <sta-menu-item disabled>Undo</sta-menu-item>
    <sta-menu-item>Redo</sta-menu-item>
  </sta-menu>
  <sta-menu-item disabled>Table</sta-menu-item>
  <sta-menu>
    <sta-menu-item>Insert row</sta-menu-item>
  </sta-menu>
</sta-menubar>
```

### Vertical

`orientation="vertical"` stacks the menubar; Up and Down move along it, and menus open to the side.

```html
<!-- example: vertical -->
<div class="sta-flex sta-gap--3 sta-width--full">
  <sta-menubar label="Tools" orientation="vertical">
    <sta-menu-item>Shapes</sta-menu-item>
    <sta-menu>
      <sta-menu-item>Rectangle</sta-menu-item>
      <sta-menu-item>Ellipse</sta-menu-item>
      <sta-menu-item>Polygon</sta-menu-item>
    </sta-menu>
    <sta-menu-item>Text</sta-menu-item>
    <sta-menu>
      <sta-menu-item>Heading</sta-menu-item>
      <sta-menu-item>Paragraph</sta-menu-item>
    </sta-menu>
    <sta-menu-item>Lines</sta-menu-item>
    <sta-menu>
      <sta-menu-item>Straight</sta-menu-item>
      <sta-menu-item>Curved</sta-menu-item>
    </sta-menu>
  </sta-menubar>
  <div
    class="sta-bg--raised sta-border sta-rounded--md sta-fg--subtle"
    style="flex: 1; min-block-size: 10rem; padding: 1rem"
  >
    Canvas: berth plan, pontoon C
  </div>
</div>
```

### Theming with tokens

The bar has its own `--sta-menubar-*` tokens; menus and items use Menu Button's `--sta-menu-*`
tokens, so one theme covers both.

```html
<!-- example: theming-tokens -->
<style>
  .quiet-bar {
    --sta-menubar-border-width: 0px;
    --sta-menubar-bg: transparent;
    --sta-menu-radius: 0.25rem;
  }
</style>
<sta-menubar class="quiet-bar" label="Editor">
  <sta-menu-item>File</sta-menu-item>
  <sta-menu>
    <sta-menu-item>New</sta-menu-item>
  </sta-menu>
  <sta-menu-item>Help</sta-menu-item>
</sta-menubar>
```

## Keyboard

The menubar is one Tab stop. Horizontal menubar (a vertical one swaps the arrows along the bar for
Up and Down, and opens menus with Right):

| Key               | In the menubar                                                               | In a menu                                                                                                                |
| ----------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Tab / Shift + Tab | Into the menubar: the item that last had focus; out of it                    | Closes every menu and leaves the menubar                                                                                 |
| Right / Left      | The next / previous item, wrapping; an open menu follows to the item reached | Right: opens a submenu, or moves to the next menubar item. Left: closes a submenu, or moves to the previous menubar item |
| Down / Up         | Opens the item's menu on its first / last item                               | The next / previous item, wrapping                                                                                       |
| Enter             | Opens the item's menu, or activates the item                                 | Opens a submenu, or activates the item and closes the menus                                                              |
| Space             | As Enter                                                                     | Toggles a checkbox or radio item without closing; otherwise as Enter                                                     |
| Home / End        | The first / last item                                                        | The first / last item                                                                                                    |
| A letter          | The next item starting with it                                               | The next item starting with it                                                                                           |
| Escape            | Closes an open menu                                                          | Closes the menu, back to the item that opened it                                                                         |

Right and Left swap in right-to-left. Keys with Control, Alt, or Meta are left alone.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

### `<sta-menubar>`

| Property      | Attribute     | Type            | Default        | Description                                                         |
| ------------- | ------------- | --------------- | -------------- | ------------------------------------------------------------------- |
| `label`       | `label`       | `string`        | none           | The menubar's name, when there's no visible label to point at.      |
| `labelledby`  | `labelledby`  | `string`        | none           | The ID of a visible label in the menubar's tree; wins over `label`. |
| `orientation` | `orientation` | `string`        | `'horizontal'` | `horizontal` (a row; menus open below) or `vertical` (a column).    |
| `items`       | none          | `StaMenuItem[]` | n/a            | Read-only. The menubar's own items.                                 |

Methods: `focus()` (the item that last had focus), `closeAll()` (closes every menu, no events).
Event: `sta-select`, `detail: { item, value, checked }`, after an item without a menu is
activated (after the item's own `click`).

### `<sta-menu>`

| Property | Attribute | Type      | Default | Description                                                                        |
| -------- | --------- | --------- | ------- | ---------------------------------------------------------------------------------- |
| `open`   | `open`    | `boolean` | `false` | Whether it shows; opening opens the menus it sits in, closing closes its submenus. |
| `label`  | `label`   | `string`  | none    | Its name, when its item's text isn't enough.                                       |

Methods: `show()`, `hide()`, `toggle(force?)` (no events). Events for user actions:
`sta-before-open` / `sta-open`, `sta-before-close` / `sta-close`, `detail: { open }`
(before-events are cancelable, except a close when focus is leaving or an item was activated).

Items and groups: see [Menu Button](/components/menu-button/) (`type`, `checked`, `disabled`,
`value`, `keyshortcuts`; `start` and `end` slots). An item before a menu also has the
`submenu-indicator` part (its chevron).

### Tokens

| Token                        | Falls back to                 |
| ---------------------------- | ----------------------------- |
| `--sta-menubar-bg`           | `--sta-color-surface`         |
| `--sta-menubar-gap`          | `--sta-space-1`               |
| `--sta-menubar-padding`      | `--sta-space-1`               |
| `--sta-menubar-border-color` | `--sta-color-border`          |
| `--sta-menubar-border-width` | `--sta-border-width`          |
| `--sta-menubar-radius`       | `--sta-radius-box`            |
| `--sta-menubar-item-bg-open` | `--sta-color-surface-hover`   |
| `--sta-menu-*`               | As in Menu Button             |
| `--sta-menu-motion-duration` | `--sta-motion-duration-short` |

## Accessibility notes

- **Roles:** `menubar` on `<sta-menubar>`, `menu` on each `<sta-menu>`, and
  `menuitem` / `menuitemcheckbox` / `menuitemradio` on the items. An item that opens a menu says so
  (`aria-haspopup`, `aria-expanded`), and its menu is named after it.
- **Structure:** each menu is the next sibling of its item, as APG describes, which keeps the
  item's name to its own text.
- **Pointer:** a click opens the first menu; after that, hovering moves between menus, as in desktop
  menubars (so a screen magnifier user isn't surprised by menus popping up on hover alone).
- **Focus is never lost:** activating an item returns focus to the menubar before the item's own
  `click` listeners run, so a dialog it opens returns focus to a visible element. Escape and Left
  return focus to the item that opened the menu.
- **Windows Contrast themes:** the bar and menus keep their edges, the focused item uses the
  highlight colors, and an open item is outlined.

## Known limits

- **Firefox, right-to-left:** menus open on the wrong side, and a submenu may open off-screen (a
  Firefox defect with right-to-left popovers in a left-to-right page). Chrome, Edge, and Safari are
  correct.
- **No link items:** use a Disclosure with links for site navigation.
- **Items that open a menu don't act** (no `click` action, no `sta-select`), as APG recommends.
- **Submenus only in a menubar** for now; a Menu Button's menu can't hold a `<sta-menu>` yet.
- **No shortcut to reach the menubar** (APG mentions one for editors); add your own and call
  `focus()`.

## Do and don't

- **Do** name the menubar, and keep its items to a few words.
- **Do** put "…" on items that open a dialog, and shortcut hints in the `end` slot.
- **Do** use a Disclosure, not a menubar, for site navigation.
- **Don't** make an item that both acts and opens a menu.
- **Don't** nest more than two levels of submenus; long menus and deep nesting are hard to use.
