# Tree view

`<sta-tree>` shows a hierarchy, such as folders and files, whose branches open and close, with
optional single or multiple selection. It implements the
[WAI-ARIA APG Tree View pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/), following
its [file directory examples](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/examples/treeview-1b/):
one Tab stop, the arrow keys to move and open branches, type-ahead, and `*` to open every sibling.

Items are `<sta-tree-item>` elements, nested the way the tree is: an item's own text is its
label, and the items inside it are its children.

Specification and design decisions: [`treeview.spec.md`](./treeview.spec.md).

```html
<!-- example: hero -->
<div class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--start sta-width--full">
  <sta-tree id="tv-hero" label="Harbour office" selection="single">
    <sta-tree-item open>
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
      >
        <path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      </svg>
      Bookings
      <sta-tree-item open>
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linejoin="round"
        >
          <path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
        </svg>
        Winter 2026
        <sta-tree-item selected
          ><svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linejoin="round"
          >
            <path d="M6 3h8l4 4v14H6z" />
            <path d="M14 3v4h4" />
          </svg>
          Berth plan.pdf</sta-tree-item
        >
        <sta-tree-item
          ><svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linejoin="round"
          >
            <path d="M6 3h8l4 4v14H6z" />
            <path d="M14 3v4h4" />
          </svg>
          Waiting list.xlsx</sta-tree-item
        >
      </sta-tree-item>
      <sta-tree-item
        ><svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linejoin="round"
        >
          <path d="M6 3h8l4 4v14H6z" />
          <path d="M14 3v4h4" />
        </svg>
        Visitor form.pdf</sta-tree-item
      >
    </sta-tree-item>
    <sta-tree-item>
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
      >
        <path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      </svg>
      Invoices
      <sta-tree-item
        ><svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linejoin="round"
        >
          <path d="M6 3h8l4 4v14H6z" />
          <path d="M14 3v4h4" />
        </svg>
        November.pdf</sta-tree-item
      >
    </sta-tree-item>
    <sta-tree-item>
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
      >
        <path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      </svg>
      Harbour notices
      <sta-tree-item
        ><svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linejoin="round"
        >
          <path d="M6 3h8l4 4v14H6z" />
          <path d="M14 3v4h4" />
        </svg>
        Winter works.pdf</sta-tree-item
      >
    </sta-tree-item>
  </sta-tree>
  <section class="sta-stack sta-gap--2 sta-border sta-rounded--md" style="padding: 1rem">
    <strong id="tv-hero-name">Berth plan.pdf</strong>
    <span class="sta-fg--subtle sta-text--sm">PDF · 1.4 MB · edited today by Grace Hopper</span>
    <div><sta-button size="s">Download</sta-button></div>
  </section>
</div>
<script>
  {
    const tree = document.querySelector('#tv-hero');
    tree.addEventListener('sta-select', () => {
      document.querySelector('#tv-hero-name').textContent = tree.selectedItems[0]?.labelText ?? '';
    });
  }
</script>
```

## Usage

With a bundler:

```js
import 'staple-ui/treeview'; // registers <sta-tree> and <sta-tree-item>
```

```html
<sta-tree label="Files">
  <sta-tree-item open>
    Documents
    <sta-tree-item>Report.pdf</sta-tree-item>
    <sta-tree-item>Budget.xlsx</sta-tree-item>
  </sta-tree-item>
  <sta-tree-item>Notes.txt</sta-tree-item>
</sta-tree>
```

Name the tree with `label`, or point `labelledby` at a visible heading. An item's text (and any
icon) is its label; put its child items after the text. `open` opens a branch.

### Tree or something else?

- **Site navigation:** use links in [Disclosure](/components/disclosure/) sections or a plain
  nested list. APG itself warns that a tree is too much for most navigation.
- **One level of choices:** a [Listbox](/components/listbox/) or radio buttons.
- **Rows with several columns or controls in them:** a [Treegrid](/components/treegrid/). Tree
  items are labels, not containers for buttons or fields.
- **A hierarchy people browse, open, and pick from** (files, categories, an outline): a tree.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Default

Down and Up move through the visible items; Right opens a branch, then moves into it; Left closes
it, then moves to the parent; Home and End jump to the first and last. Typing a letter jumps to
the next item that starts with it. `*` opens every closed branch at the current level. Enter (or
a click) on a file fires `sta-activate`.

```html
<!-- example: default -->
<sta-tree id="tv-default" label="Project files">
  <sta-tree-item open>
    src
    <sta-tree-item>
      components
      <sta-tree-item>button.ts</sta-tree-item>
      <sta-tree-item>tree.ts</sta-tree-item>
    </sta-tree-item>
    <sta-tree-item>index.ts</sta-tree-item>
  </sta-tree-item>
  <sta-tree-item>
    docs
    <sta-tree-item>guide.md</sta-tree-item>
  </sta-tree-item>
  <sta-tree-item>package.json</sta-tree-item>
</sta-tree>
<p id="tv-default-out">Press Enter on a file.</p>
<script>
  document.querySelector('#tv-default').addEventListener('sta-activate', (event) => {
    document.querySelector('#tv-default-out').textContent =
      `Opened ${event.detail.item.textContent.trim()}.`;
  });
</script>
```

### Single selection

With `selection="single"`, Enter, Space, or a click selects an item. Moving with the arrow keys
doesn't change the selection, so people can explore first. `sta-select` tells you what was
chosen; `selectedItems` lists it.

```html
<!-- example: single -->
<div class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--start sta-width--full">
  <sta-tree id="tv-single" label="Categories" selection="single">
    <sta-tree-item open>
      Clothing
      <sta-tree-item>Jackets</sta-tree-item>
      <sta-tree-item selected>Boots</sta-tree-item>
      <sta-tree-item>Gloves</sta-tree-item>
    </sta-tree-item>
    <sta-tree-item>
      Deck gear
      <sta-tree-item>Lines</sta-tree-item>
      <sta-tree-item>Fenders</sta-tree-item>
    </sta-tree-item>
    <sta-tree-item>Safety</sta-tree-item>
  </sta-tree>
  <section class="sta-stack sta-gap--2">
    <strong id="tv-single-out">Boots · 12 products</strong>
    <ul class="sta-reset-list sta-stack sta-gap--2">
      <li class="sta-split">
        <span>Deck boot</span><span class="sta-fg--subtle sta-text--sm">$89</span>
      </li>
      <li class="sta-split">
        <span>Sea boot</span><span class="sta-fg--subtle sta-text--sm">$120</span>
      </li>
      <li class="sta-split">
        <span>Dinghy shoe</span><span class="sta-fg--subtle sta-text--sm">$45</span>
      </li>
    </ul>
  </section>
</div>
<script>
  {
    const tree = document.querySelector('#tv-single');
    tree.addEventListener('sta-select', () => {
      document.querySelector('#tv-single-out').textContent =
        `${tree.selectedItems.map((item) => item.labelText).join(', ')} · 12 products`;
    });
  }
</script>
```

### Multiple selection

With `selection="multiple"`, Space or a click adds or removes an item; Shift + arrow keys select
as they move; Shift + Space or Shift + click selects a range; Control + A (Command + A on a Mac)
selects everything, or clears it.

```html
<!-- example: multiple -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="sta-cluster sta-gap--2 sta-align--center">
    <sta-avatar initials="KT"></sta-avatar>
    <div class="sta-stack sta-gap--1">
      <strong>Kai Tanaka</strong>
      <span class="sta-fg--subtle sta-text--sm">Dock hand · what Kai can do</span>
    </div>
  </div>
  <sta-tree label="Kai Tanaka’s access" selection="multiple">
    <sta-tree-item open>
      Bookings
      <sta-tree-item selected>View</sta-tree-item>
      <sta-tree-item selected>Change</sta-tree-item>
      <sta-tree-item>Cancel</sta-tree-item>
    </sta-tree-item>
    <sta-tree-item open>
      Billing
      <sta-tree-item>View invoices</sta-tree-item>
      <sta-tree-item disabled>Change rates (owners only)</sta-tree-item>
    </sta-tree-item>
  </sta-tree>
  <div><sta-button variant="primary">Save access</sta-button></div>
</section>
```

A disabled item can be reached (so people learn it exists) but not selected.

### Loading children when a branch opens

Mark an item `branch` when its children aren't there yet. When it opens (`sta-open`), set
`busy`, add the children, then clear `busy`. Screen readers hear it as a collapsed branch before it
loads, and as busy while it loads.

```html
<!-- example: lazy -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <div class="sta-stack sta-gap--1">
    <strong id="tv-lazy-heading">Logbook archive</strong>
    <span class="sta-fg--subtle sta-text--sm">Open a year to load its months.</span>
  </div>
  <sta-tree id="tv-lazy" labelledby="tv-lazy-heading">
    <sta-tree-item branch>2024</sta-tree-item>
    <sta-tree-item branch>2025</sta-tree-item>
    <sta-tree-item branch>2026</sta-tree-item>
  </sta-tree>
</section>
<script>
  document.querySelector('#tv-lazy').addEventListener('sta-open', (event) => {
    const item = event.target;
    if (item.items.length > 0) return; // already loaded
    item.busy = true;
    setTimeout(() => {
      for (const [month, entries] of [
        ['January', 42],
        ['February', 38],
        ['March', 51],
      ]) {
        const child = document.createElement('sta-tree-item');
        child.textContent = `${month} · ${entries} entries`;
        item.append(child);
      }
      item.busy = false;
    }, 600);
  });
</script>
```

### Opening everything from script

`expandAll()` and `collapseAll()` open or close every branch, and setting `open` opens one; none of
them fires events.

```html
<!-- example: controlled -->
<div class="sta-grid sta-grid--cols-3 sta-gap--4 sta-align--start sta-width--full">
  <nav aria-labelledby="tv-outline-heading" class="sta-stack sta-gap--2">
    <h3 id="tv-outline-heading">Berth holder handbook</h3>
    <div class="sta-cluster sta-gap--2">
      <sta-button id="tv-open-all" size="s">Open all</sta-button>
      <sta-button id="tv-close-all" size="s">Close all</sta-button>
    </div>
    <sta-tree id="tv-outline" labelledby="tv-outline-heading">
      <sta-tree-item>
        Arriving
        <sta-tree-item>Calling the office</sta-tree-item>
        <sta-tree-item>Finding your berth</sta-tree-item>
      </sta-tree-item>
      <sta-tree-item>
        Staying
        <sta-tree-item>
          Power and water
          <sta-tree-item>Shore power</sta-tree-item>
          <sta-tree-item>Water points</sta-tree-item>
        </sta-tree-item>
      </sta-tree-item>
      <sta-tree-item>Leaving</sta-tree-item>
    </sta-tree>
  </nav>
  <section class="sta-stack sta-gap--2" style="grid-column: span 2">
    <strong>Finding your berth</strong>
    <p>
      Pontoons are lettered from the harbour mouth. Your berth number is on your booking and on the
      post at the end of the finger.
    </p>
  </section>
</div>
<script>
  {
    const tree = document.querySelector('#tv-outline');
    document.querySelector('#tv-open-all').addEventListener('click', () => tree.expandAll());
    document.querySelector('#tv-close-all').addEventListener('click', () => tree.collapseAll());
  }
</script>
```

The heading names the tree through `labelledby`.

### Themed

Set component tokens on the tree or any ancestor; they reach every item.

```html
<!-- example: themed -->
<style>
  .tv-themed {
    --sta-tree-indent: 1rem;
    --sta-tree-bg-selected: #1c43b3;
    --sta-tree-fg-selected: #ffffff;
    --sta-tree-radius: 0;
  }
</style>
<div class="tv-themed">
  <sta-tree label="Departments" selection="single">
    <sta-tree-item open>
      Engineering
      <sta-tree-item selected>Platform</sta-tree-item>
      <sta-tree-item>Design systems</sta-tree-item>
    </sta-tree-item>
    <sta-tree-item>Marketing</sta-tree-item>
  </sta-tree>
</div>
```

When you change colors, check that text meets 4.5:1 on the selected row and the focus outline 3:1.

## Keyboard

| Key                                         | Action                                                                              |
| ------------------------------------------- | ----------------------------------------------------------------------------------- |
| Tab                                         | Into the tree (on the selected item, else the first), and out of it                 |
| Down / Up                                   | Next / previous visible item                                                        |
| Right                                       | Closed branch: opens it. Open branch: its first child. A file: nothing              |
| Left                                        | Open branch: closes it. Otherwise: its parent                                       |
| Home / End                                  | First / last visible item                                                           |
| Enter                                       | Branch: opens or closes it. File: `sta-activate`. Selects first, with one selection |
| Space                                       | One selection: selects. Several: adds or removes                                    |
| Letters                                     | The next visible item that starts with what you type                                |
| `*`                                         | Opens every closed branch at this level                                             |
| Shift + Down / Up                           | Several: move and select                                                            |
| Shift + Space                               | Several: select from the last selected item to here                                 |
| Control + Shift + Home / End (Command, Mac) | Several: select to the first / last visible item                                    |
| Control + A (Command + A, Mac)              | Several: select all, or clear all                                                   |

Right and Left keep their meaning in right-to-left: Right opens, Left closes.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the complete
reference. Summary:

### `sta-tree`

| Property        | Attribute    | Type                               | Default  | Description                                                   |
| --------------- | ------------ | ---------------------------------- | -------- | ------------------------------------------------------------- |
| `label`         | `label`      | `string`                           | none     | The tree's name, when there's no visible heading.             |
| `labelledby`    | `labelledby` | `string`                           | none     | The ID of a visible heading that names the tree; wins.        |
| `selection`     | `selection`  | `'none' \| 'single' \| 'multiple'` | `'none'` | Whether items can be selected. Reflects.                      |
| `items`         | none         | `StaTreeItem[]`                    | n/a      | Read-only: every item, in order.                              |
| `visibleItems`  | none         | `StaTreeItem[]`                    | n/a      | Read-only: the items people can reach (inside open branches). |
| `selectedItems` | none         | `StaTreeItem[]`                    | n/a      | Read-only: the selected items, in order.                      |

Methods: `expandAll()` and `collapseAll()`, without events.

### Events

| Event                                                             | On       | Detail     | Fired when                                                                                         |
| ----------------------------------------------------------------- | -------- | ---------- | -------------------------------------------------------------------------------------------------- |
| `sta-before-open` / `sta-open` / `sta-before-close` / `sta-close` | the item | `{ open }` | People open or close a branch (they bubble; listen on the tree). The before-events are cancelable. |
| `sta-select`                                                      | the tree | `{ item }` | People change the selection.                                                                       |
| `sta-activate`                                                    | the tree | `{ item }` | Enter or a click on an item without children.                                                      |

Nothing fires for changes made in code.

### Slots and parts

- `sta-tree`: the default slot holds the top-level items; part `base`.
- `sta-tree-item`: its text, icons, and child items go in directly (no `slot` attributes); parts
  `row`, `chevron`, `spacer`, `label`, `busy`, and `group`.

### CSS custom properties

| Token                            | Falls back to               |
| -------------------------------- | --------------------------- |
| `--sta-tree-fg`                  | `--sta-color-text`          |
| `--sta-tree-indent`              | `--sta-space-6` (24px)      |
| `--sta-tree-item-padding-block`  | `--sta-space-1`             |
| `--sta-tree-item-padding-inline` | `--sta-space-2`             |
| `--sta-tree-item-min-size`       | `--sta-target-size-min`     |
| `--sta-tree-bg-hover`            | `--sta-color-surface-hover` |
| `--sta-tree-bg-selected`         | `--sta-color-action-bg`     |
| `--sta-tree-fg-selected`         | `--sta-color-action-fg`     |
| `--sta-tree-fg-disabled`         | `--sta-color-disabled-fg`   |
| `--sta-tree-chevron-size`        | `--sta-control-size`        |
| `--sta-tree-radius`              | `--sta-radius-control`      |
| `--sta-tree-focus-ring-color`    | `--sta-focus-ring-color`    |
| `--sta-tree-focus-ring-width`    | `--sta-focus-ring-width`    |
| `--sta-tree-focus-ring-offset`   | `--sta-focus-ring-offset`   |

## API: sta-tree-item

The items' own API (generated from the manifest on the docs site):

| Property   | Attribute  | Type            | Default | Description                                         |
| ---------- | ---------- | --------------- | ------- | --------------------------------------------------- |
| `open`     | `open`     | `boolean`       | `false` | Its branch is open. Reflects.                       |
| `selected` | `selected` | `boolean`       | `false` | Selected (when the tree has `selection`). Reflects. |
| `disabled` | `disabled` | `boolean`       | `false` | Reachable, but can't be selected or activated.      |
| `branch`   | `branch`   | `boolean`       | `false` | A branch whose children aren't loaded yet.          |
| `busy`     | `busy`     | `boolean`       | `false` | Its children are loading.                           |
| `level`    | none       | `number`        | n/a     | Read-only: 1 for top-level items.                   |
| `items`    | none       | `StaTreeItem[]` | n/a     | Read-only: its child items.                         |

Methods: `show()`, `hide()`, and `toggle(force?)` open and close its branch without events.

## Accessibility notes

- **Roles:** a `tree` of `treeitem`s; each branch keeps its children in a `group`, so an item's
  name is its own label (not its children's) and screen readers hear its level. Level, position
  ("2 of 5"), and set size are declared on every item, so every browser reports them the same way.
- **Branches:** open and closed branches are announced as expanded or collapsed; items without
  children have no expanded state. Closed branches' children are hidden from screen readers and
  the keyboard.
- **Focus:** one Tab stop. Closing a branch with focus inside moves focus to the branch; removing
  the focused item moves focus to the item now in its place.
- **Selection:** never follows focus, so people can move freely; Enter, Space, or a click selects.
  Selected items have a solid row in the action color, at least 3:1 against the tree (not color
  alone).
- **Lazy loading:** a `branch` item is announced as collapsed before its children load, and as
  busy while `busy` is set.
- **Name:** `labelledby` (a visible heading) or `label`. An `aria-label` on the element itself
  isn't used.
- **Forced colors:** selected rows use the system highlight colors; the focus outline uses the text
  color; chevrons follow the text color.
- **Reduced motion:** the chevron turns instantly; nothing else moves.

## Known limits

- Vertical trees only; no navigation trees with links as items, no drag to reorder, and no
  virtualization (every item is in the page).
- Items are labels: don't put buttons, links, or fields inside them (use a treegrid for that).
- An item's label is its own text and icons; keep it short and put it before the child items.

## Do and don't

| Do                                                                               | Don't                                                            |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Name every tree with a visible heading (`labelledby`) or `label`.                | Leave a tree unnamed.                                            |
| Use a tree for hierarchies people browse: files, categories, outlines.           | Use a tree for site navigation; use Disclosure or a nested list. |
| Keep item labels short and distinct at the start, so typing a letter finds them. | Start many items with the same words.                            |
| Use `branch` and `busy` for children that load later.                            | Leave an empty branch looking like a file until it loads.        |
| Listen for `sta-activate` to open files and `sta-select` for choices.            | Expect events when your code sets `open` or `selected`.          |
| Theme with tokens, and check contrast afterwards.                                | Put controls inside items.                                       |
