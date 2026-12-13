# Treegrid

`<gs-treegrid>` shows rows of cells, such as messages, files, or tasks, where any row can
open to show child rows. People move through it by row and by cell, open and close rows, and use
links or buttons inside cells. It implements the
[WAI-ARIA APG Treegrid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/), following
its [e-mail inbox example](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/examples/treegrid-1/)
with rows focused first.

Rows are `<gs-treegrid-row>` elements, nested the way the hierarchy is: a row holds its
`<gs-treegrid-cell>`s, then its child rows. The columns line up at every level.

Specification and design decisions: [`treegrid.spec.md`](./treegrid.spec.md).

```html
<!-- example: hero -->
<gs-treegrid label="Harbour office drive" selection="single">
  <gs-treegrid-row header>
    <gs-treegrid-cell>Name</gs-treegrid-cell>
    <gs-treegrid-cell>Size</gs-treegrid-cell>
    <gs-treegrid-cell>Edited</gs-treegrid-cell>
  </gs-treegrid-row>
  <gs-treegrid-row open>
    <gs-treegrid-cell row-header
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
        <path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      </svg>
      Bookings</gs-treegrid-cell
    >
    <gs-treegrid-cell>3 files</gs-treegrid-cell>
    <gs-treegrid-cell>Today</gs-treegrid-cell>
    <gs-treegrid-row selected>
      <gs-treegrid-cell row-header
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
        Berth plan.pdf</gs-treegrid-cell
      >
      <gs-treegrid-cell>1.4 MB</gs-treegrid-cell>
      <gs-treegrid-cell>Today, Grace Hopper</gs-treegrid-cell>
    </gs-treegrid-row>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header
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
        Waiting list.xlsx</gs-treegrid-cell
      >
      <gs-treegrid-cell>220 KB</gs-treegrid-cell>
      <gs-treegrid-cell>Monday, Sam Rivera</gs-treegrid-cell>
    </gs-treegrid-row>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header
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
        Visitor form.pdf</gs-treegrid-cell
      >
      <gs-treegrid-cell>96 KB</gs-treegrid-cell>
      <gs-treegrid-cell>2 December</gs-treegrid-cell>
    </gs-treegrid-row>
  </gs-treegrid-row>
  <gs-treegrid-row>
    <gs-treegrid-cell row-header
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
        <path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      </svg>
      Invoices</gs-treegrid-cell
    >
    <gs-treegrid-cell>48 files</gs-treegrid-cell>
    <gs-treegrid-cell>Yesterday</gs-treegrid-cell>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header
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
        November.pdf</gs-treegrid-cell
      >
      <gs-treegrid-cell>310 KB</gs-treegrid-cell>
      <gs-treegrid-cell>Yesterday, Ada Moreno</gs-treegrid-cell>
    </gs-treegrid-row>
  </gs-treegrid-row>
</gs-treegrid>
```

## Usage

With a bundler:

```js
import 'gesso-ui/treegrid'; // registers <gs-treegrid>, <gs-treegrid-row>, <gs-treegrid-cell>
```

```html
<gs-treegrid label="Inbox">
  <gs-treegrid-row header>
    <gs-treegrid-cell>Subject</gs-treegrid-cell>
    <gs-treegrid-cell>From</gs-treegrid-cell>
  </gs-treegrid-row>
  <gs-treegrid-row open>
    <gs-treegrid-cell row-header>Launch plan</gs-treegrid-cell>
    <gs-treegrid-cell>Ana</gs-treegrid-cell>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>Re: Launch plan</gs-treegrid-cell>
      <gs-treegrid-cell>Ben</gs-treegrid-cell>
    </gs-treegrid-row>
  </gs-treegrid-row>
</gs-treegrid>
```

- Name the treegrid with `label`, or point `labelledby` at a visible heading.
- `header` on the first row makes its cells column headers. `row-header` on a cell makes it the
  row's header, which screen readers read when moving up and down a column.
- Give every row the same number of cells. Child rows go after the row's cells.
- `open` opens a row.

### Treegrid or something else?

- **A hierarchy of single labels** (folders, categories): a [Tree view](/components/treeview/).
  APG says a treegrid whose cells can't be focused should be a tree.
- **Rows and columns with no hierarchy:** a [Table](/components/table/), which keeps the browser's
  own table reading. Screen readers read tables more reliably than treegrids.
- **Rows with child rows, several columns, and things to do in the cells:** a treegrid.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Default

Tab moves to the first row. Down and Up move between rows; Right opens a closed row, and on an
open row (or one with no children) moves into its cells; Left closes a row, and from the first
cell goes back to the row. Enter on a row with no children fires `gs-activate`.

```html
<!-- example: default -->
<gs-treegrid id="tg-default" label="Inbox">
  <gs-treegrid-row header>
    <gs-treegrid-cell>Subject</gs-treegrid-cell>
    <gs-treegrid-cell>From</gs-treegrid-cell>
    <gs-treegrid-cell>Received</gs-treegrid-cell>
  </gs-treegrid-row>
  <gs-treegrid-row open>
    <gs-treegrid-cell row-header>Lamp posts on pontoon C</gs-treegrid-cell>
    <gs-treegrid-cell><a href="mailto:grace@example.com">Grace Hopper</a></gs-treegrid-cell>
    <gs-treegrid-cell>Today</gs-treegrid-cell>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>Re: Lamp posts on pontoon C</gs-treegrid-cell>
      <gs-treegrid-cell><a href="mailto:sam@example.com">Sam Rivera</a></gs-treegrid-cell>
      <gs-treegrid-cell>Today</gs-treegrid-cell>
    </gs-treegrid-row>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>Re: Lamp posts on pontoon C</gs-treegrid-cell>
      <gs-treegrid-cell><a href="mailto:kai@example.com">Kai Tanaka</a></gs-treegrid-cell>
      <gs-treegrid-cell>Today</gs-treegrid-cell>
    </gs-treegrid-row>
  </gs-treegrid-row>
  <gs-treegrid-row>
    <gs-treegrid-cell row-header>Winter rates</gs-treegrid-cell>
    <gs-treegrid-cell><a href="mailto:ada@example.com">Ada Moreno</a></gs-treegrid-cell>
    <gs-treegrid-cell>Monday</gs-treegrid-cell>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>Re: Winter rates</gs-treegrid-cell>
      <gs-treegrid-cell><a href="mailto:grace@example.com">Grace Hopper</a></gs-treegrid-cell>
      <gs-treegrid-cell>Tuesday</gs-treegrid-cell>
    </gs-treegrid-row>
  </gs-treegrid-row>
</gs-treegrid>
<p id="tg-default-out">Press Enter on a reply.</p>
<script>
  document.querySelector('#tg-default').addEventListener('gs-activate', (event) => {
    const [subject, from] = event.detail.row.cells;
    document.querySelector('#tg-default-out').textContent =
      `Opened "${subject.textContent.trim()}" from ${from.textContent.trim()}.`;
  });
</script>
```

A cell holding one link or button passes focus to it, so Enter follows the link.

### Single selection

With `selection="single"`, Space, Enter on a row with no children, or a click selects a row.
Moving with the arrow keys doesn't change the selection. `gs-select` tells you a row was
chosen; `selectedRows` lists it.

```html
<!-- example: single -->
<gs-treegrid id="tg-single" label="Winter works" selection="single">
  <gs-treegrid-row header>
    <gs-treegrid-cell>Task</gs-treegrid-cell>
    <gs-treegrid-cell>Owner</gs-treegrid-cell>
    <gs-treegrid-cell>Due</gs-treegrid-cell>
  </gs-treegrid-row>
  <gs-treegrid-row open>
    <gs-treegrid-cell row-header>Pontoon C repairs</gs-treegrid-cell>
    <gs-treegrid-cell>Grace Hopper</gs-treegrid-cell>
    <gs-treegrid-cell>January</gs-treegrid-cell>
    <gs-treegrid-row selected>
      <gs-treegrid-cell row-header>Replace decking</gs-treegrid-cell>
      <gs-treegrid-cell>Sam Rivera</gs-treegrid-cell>
      <gs-treegrid-cell>12 January</gs-treegrid-cell>
    </gs-treegrid-row>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>New lamp posts</gs-treegrid-cell>
      <gs-treegrid-cell>Kai Tanaka</gs-treegrid-cell>
      <gs-treegrid-cell>20 January</gs-treegrid-cell>
    </gs-treegrid-row>
  </gs-treegrid-row>
  <gs-treegrid-row>
    <gs-treegrid-cell row-header>Dredge the channel</gs-treegrid-cell>
    <gs-treegrid-cell>Ada Moreno</gs-treegrid-cell>
    <gs-treegrid-cell>February</gs-treegrid-cell>
  </gs-treegrid-row>
</gs-treegrid>
<p id="tg-single-out">Selected: Replace decking</p>
<script>
  {
    const grid = document.querySelector('#tg-single');
    grid.addEventListener('gs-select', () => {
      document.querySelector('#tg-single-out').textContent =
        `Selected: ${grid.selectedRows.map((row) => row.cells[0].textContent.trim()).join(', ')}`;
    });
  }
</script>
```

### Multiple selection

With `selection="multiple"`, Space or a click adds or removes a row; Shift + Down / Up select as
they move; Shift + Space or Shift + click selects a range; Control + A (Command + A on a Mac)
selects everything, or clears it. On a cell, Shift + Space selects its row.

```html
<!-- example: multiple -->
<section
  class="gs-stack gs-gap--3 gs-border gs-rounded--md gs-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Share files with the auditor</strong>
  <gs-treegrid id="tg-share" label="Files to share" selection="multiple">
    <gs-treegrid-row header>
      <gs-treegrid-cell>Name</gs-treegrid-cell>
      <gs-treegrid-cell>Size</gs-treegrid-cell>
    </gs-treegrid-row>
    <gs-treegrid-row open>
      <gs-treegrid-cell row-header>Reports</gs-treegrid-cell>
      <gs-treegrid-cell>3 files</gs-treegrid-cell>
      <gs-treegrid-row selected>
        <gs-treegrid-cell row-header>Accounts 2025.pdf</gs-treegrid-cell>
        <gs-treegrid-cell>2 MB</gs-treegrid-cell>
      </gs-treegrid-row>
      <gs-treegrid-row selected>
        <gs-treegrid-cell row-header>Berth income.xlsx</gs-treegrid-cell>
        <gs-treegrid-cell>640 KB</gs-treegrid-cell>
      </gs-treegrid-row>
      <gs-treegrid-row disabled>
        <gs-treegrid-cell row-header>Salaries.pdf (restricted)</gs-treegrid-cell>
        <gs-treegrid-cell>1 MB</gs-treegrid-cell>
      </gs-treegrid-row>
    </gs-treegrid-row>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>Notes.txt</gs-treegrid-cell>
      <gs-treegrid-cell>4 KB</gs-treegrid-cell>
    </gs-treegrid-row>
  </gs-treegrid>
  <div class="gs-cluster gs-gap--2">
    <gs-button id="tg-share-button" variant="primary">Share 2 files</gs-button>
    <gs-button>Cancel</gs-button>
  </div>
</section>
<script>
  {
    const grid = document.querySelector('#tg-share');
    grid.addEventListener('gs-select', () => {
      const count = grid.selectedRows.length;
      document.querySelector('#tg-share-button').textContent =
        count === 1 ? 'Share 1 file' : `Share ${count} files`;
    });
  }
</script>
```

A disabled row can be reached (so people learn it exists) but not selected or activated.

### Buttons and links in cells

A cell can hold one widget (a link, a button, a [Button](/components/button/), a
[Checkbox](/components/checkbox/), or a [Switch](/components/switch/)), which takes the cell's
focus. A cell holding several is focused itself. Tab moves through the focused row's widgets, then
out of the treegrid; widgets in other rows are left out of the Tab order until their row is
focused, so Tab doesn't walk the whole grid.

```html
<!-- example: widgets -->
<gs-treegrid id="tg-widgets" label="Pontoon alerts">
  <gs-treegrid-row header>
    <gs-treegrid-cell>Pontoon</gs-treegrid-cell>
    <gs-treegrid-cell>Notify</gs-treegrid-cell>
    <gs-treegrid-cell>Actions</gs-treegrid-cell>
  </gs-treegrid-row>
  <gs-treegrid-row open>
    <gs-treegrid-cell row-header>Pontoon C</gs-treegrid-cell>
    <gs-treegrid-cell
      ><gs-switch label="Notify about Pontoon C" checked></gs-switch
    ></gs-treegrid-cell>
    <gs-treegrid-cell>
      <gs-button>Open</gs-button>
      <gs-button>Archive</gs-button>
    </gs-treegrid-cell>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>Berth C12</gs-treegrid-cell>
      <gs-treegrid-cell
        ><gs-switch label="Notify about Berth C12" checked></gs-switch
      ></gs-treegrid-cell>
      <gs-treegrid-cell><gs-button>Open</gs-button></gs-treegrid-cell>
    </gs-treegrid-row>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>Berth C14</gs-treegrid-cell>
      <gs-treegrid-cell><gs-switch label="Notify about Berth C14"></gs-switch></gs-treegrid-cell>
      <gs-treegrid-cell><gs-button>Open</gs-button></gs-treegrid-cell>
    </gs-treegrid-row>
  </gs-treegrid-row>
  <gs-treegrid-row>
    <gs-treegrid-cell row-header>Pontoon D</gs-treegrid-cell>
    <gs-treegrid-cell><gs-switch label="Notify about Pontoon D"></gs-switch></gs-treegrid-cell>
    <gs-treegrid-cell><gs-button>Open</gs-button></gs-treegrid-cell>
  </gs-treegrid-row>
</gs-treegrid>
```

Give each widget a name that makes sense on its own ("Notify about Tokens", not "Notify"), since
people may reach it without hearing its row. Widgets that use the arrow keys or typing (text
fields, selects, sliders, menu buttons) aren't supported in cells.

### Loading child rows when a row opens

Mark a row `branch` when its children aren't there yet. When it opens (`gs-open`), set `busy`,
add the rows, then clear `busy`. Screen readers hear it as collapsed before it loads, and as busy
while it loads.

```html
<!-- example: lazy -->
<gs-treegrid id="tg-lazy" label="Chandlery orders">
  <gs-treegrid-row header>
    <gs-treegrid-cell>Order</gs-treegrid-cell>
    <gs-treegrid-cell>Total</gs-treegrid-cell>
  </gs-treegrid-row>
  <gs-treegrid-row branch data-lines="Mooring line, 12 m × 2|$96;Fender, cylinder|$24">
    <gs-treegrid-cell row-header>Order 1042 · Sam Rivera</gs-treegrid-cell>
    <gs-treegrid-cell>$120</gs-treegrid-cell>
  </gs-treegrid-row>
  <gs-treegrid-row branch data-lines="Boat hook|$32;Throw line|$16">
    <gs-treegrid-cell row-header>Order 1043 · Ada Moreno</gs-treegrid-cell>
    <gs-treegrid-cell>$48</gs-treegrid-cell>
  </gs-treegrid-row>
  <gs-treegrid-row branch data-lines="Boat hook|$32">
    <gs-treegrid-cell row-header>Order 1044 · Kai Tanaka</gs-treegrid-cell>
    <gs-treegrid-cell>$32</gs-treegrid-cell>
  </gs-treegrid-row>
</gs-treegrid>
<script>
  document.querySelector('#tg-lazy').addEventListener('gs-open', (event) => {
    const row = event.target;
    if (row.rows.length > 0) return; // already loaded
    row.busy = true;
    setTimeout(() => {
      // A stand-in for fetch(): each order's lines are in its data-lines attribute.
      for (const line of row.dataset.lines.split(';')) {
        const [item, price] = line.split('|');
        const child = document.createElement('gs-treegrid-row');
        child.innerHTML = `<gs-treegrid-cell row-header>${item}</gs-treegrid-cell><gs-treegrid-cell>${price}</gs-treegrid-cell>`;
        row.append(child);
      }
      row.busy = false;
    }, 600);
  });
</script>
```

### Column sizes, scrolling, and opening everything

Columns size to their content by default. Set `--gs-treegrid-columns` to any grid column
template to size them yourself, and `--gs-treegrid-max-block-size` to make the treegrid
scroll; Page Down and Page Up then move a screenful. `expandAll()` and `collapseAll()` open or
close every row, without events. A heading names this one through `labelledby`, and the
`gs-width--full` utility class lets it fill the width its `fr` columns share.

```html
<!-- example: controlled -->
<style>
  #tg-outline {
    --gs-treegrid-columns: minmax(12rem, 2fr) 1fr 6rem;
    --gs-treegrid-max-block-size: 16rem;
  }
</style>
<p>
  <gs-button id="tg-open-all">Open all</gs-button>
  <gs-button id="tg-close-all">Close all</gs-button>
</p>
<h3 id="tg-outline-heading">Budget</h3>
<gs-treegrid id="tg-outline" class="gs-width--full" labelledby="tg-outline-heading">
  <gs-treegrid-row header>
    <gs-treegrid-cell>Line</gs-treegrid-cell>
    <gs-treegrid-cell>Team</gs-treegrid-cell>
    <gs-treegrid-cell>Amount</gs-treegrid-cell>
  </gs-treegrid-row>
  <gs-treegrid-row>
    <gs-treegrid-cell row-header>People</gs-treegrid-cell>
    <gs-treegrid-cell>All</gs-treegrid-cell>
    <gs-treegrid-cell>€640k</gs-treegrid-cell>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>Salaries</gs-treegrid-cell>
      <gs-treegrid-cell>All</gs-treegrid-cell>
      <gs-treegrid-cell>€580k</gs-treegrid-cell>
    </gs-treegrid-row>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>Training</gs-treegrid-cell>
      <gs-treegrid-cell>All</gs-treegrid-cell>
      <gs-treegrid-cell>€60k</gs-treegrid-cell>
    </gs-treegrid-row>
  </gs-treegrid-row>
  <gs-treegrid-row>
    <gs-treegrid-cell row-header>Tools</gs-treegrid-cell>
    <gs-treegrid-cell>Engineering</gs-treegrid-cell>
    <gs-treegrid-cell>€90k</gs-treegrid-cell>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>Hosting</gs-treegrid-cell>
      <gs-treegrid-cell>Engineering</gs-treegrid-cell>
      <gs-treegrid-cell>€55k</gs-treegrid-cell>
    </gs-treegrid-row>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>Licenses</gs-treegrid-cell>
      <gs-treegrid-cell>Engineering</gs-treegrid-cell>
      <gs-treegrid-cell>€35k</gs-treegrid-cell>
    </gs-treegrid-row>
  </gs-treegrid-row>
  <gs-treegrid-row>
    <gs-treegrid-cell row-header>Travel</gs-treegrid-cell>
    <gs-treegrid-cell>Sales</gs-treegrid-cell>
    <gs-treegrid-cell>€40k</gs-treegrid-cell>
  </gs-treegrid-row>
</gs-treegrid>
<script>
  {
    const grid = document.querySelector('#tg-outline');
    document.querySelector('#tg-open-all').addEventListener('click', () => grid.expandAll());
    document.querySelector('#tg-close-all').addEventListener('click', () => grid.collapseAll());
  }
</script>
```

On a narrow screen the treegrid keeps words whole and scrolls sideways inside itself; the page
doesn't scroll.

### Themed

Set component tokens on the treegrid or any ancestor; they reach every row and cell.

```html
<!-- example: themed -->
<style>
  .tg-themed {
    --gs-treegrid-header-bg: #111d45;
    --gs-treegrid-header-fg: #ffffff;
    --gs-treegrid-bg-selected: #1c43b3;
    --gs-treegrid-fg-selected: #ffffff;
    --gs-treegrid-cell-padding-block: 0.25rem;
    --gs-treegrid-radius: 0;
  }
</style>
<div class="tg-themed">
  <gs-treegrid label="Departments" selection="single">
    <gs-treegrid-row header>
      <gs-treegrid-cell>Department</gs-treegrid-cell>
      <gs-treegrid-cell>People</gs-treegrid-cell>
    </gs-treegrid-row>
    <gs-treegrid-row open>
      <gs-treegrid-cell row-header>Engineering</gs-treegrid-cell>
      <gs-treegrid-cell>42</gs-treegrid-cell>
      <gs-treegrid-row selected>
        <gs-treegrid-cell row-header>Platform</gs-treegrid-cell>
        <gs-treegrid-cell>12</gs-treegrid-cell>
      </gs-treegrid-row>
    </gs-treegrid-row>
    <gs-treegrid-row>
      <gs-treegrid-cell row-header>Marketing</gs-treegrid-cell>
      <gs-treegrid-cell>9</gs-treegrid-cell>
    </gs-treegrid-row>
  </gs-treegrid>
</div>
```

When you change colors, check that text meets 4.5:1 on the header and selected rows, and the focus
outline 3:1.

## Keyboard

On a row:

| Key                                         | Action                                                                                                 |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Tab / Shift + Tab                           | Into the treegrid (the selected row, else the first); the row's widgets; out                           |
| Right                                       | Closed row: opens it. Open row, or no children: its first cell                                         |
| Left                                        | Open row: closes it. Otherwise: its parent row                                                         |
| Down / Up                                   | Next / previous visible row                                                                            |
| Page Down / Page Up                         | A screenful of rows down / up                                                                          |
| Home / End, Control + Home / End            | First / last visible row                                                                               |
| Enter                                       | Row with children: opens or closes it. Otherwise: `gs-activate` (selects it first, with one selection) |
| Space                                       | One selection: selects. Several: adds or removes                                                       |
| Shift + Down / Up                           | Several: move and select                                                                               |
| Shift + Space                               | Several: select from the last selected row to here                                                     |
| Control + Shift + Home / End (Command, Mac) | Several: select to the first / last visible row                                                        |
| Control + A (Command + A, Mac)              | Several: select all, or clear all                                                                      |

On a cell (or the widget in it):

| Key                  | Action                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------- |
| Tab / Shift + Tab    | The row's next / previous widget, then out                                              |
| Right / Left         | Next / previous cell; from the first cell, Left goes back to the row                    |
| Down / Up            | The same column in the next / previous visible row                                      |
| Page Down / Page Up  | A screenful down / up, in the same column                                               |
| Home / End           | First / last cell in the row                                                            |
| Control + Home / End | The same column in the first / last visible row                                         |
| Enter, Space         | A widget's own action. A cell without one: as on its row; Shift + Space selects the row |

In right-to-left, Left and Right swap, so they follow the screen.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the complete
reference. Summary:

### `gs-treegrid`

| Property       | Attribute    | Type                               | Default  | Description                                                |
| -------------- | ------------ | ---------------------------------- | -------- | ---------------------------------------------------------- |
| `label`        | `label`      | `string`                           | none     | The treegrid's name, when there's no visible heading.      |
| `labelledby`   | `labelledby` | `string`                           | none     | The ID of a visible heading that names the treegrid; wins. |
| `selection`    | `selection`  | `'none' \| 'single' \| 'multiple'` | `'none'` | Whether rows can be selected. Reflects.                    |
| `rows`         | none         | `GsTreegridRow[]`                  | n/a      | Read-only: every row (not the header row), in order.       |
| `visibleRows`  | none         | `GsTreegridRow[]`                  | n/a      | Read-only: the rows people can reach (inside open rows).   |
| `selectedRows` | none         | `GsTreegridRow[]`                  | n/a      | Read-only: the selected rows, in order.                    |

Methods: `expandAll()` and `collapseAll()`, without events.

### Events

| Event                                                         | On           | Detail          | Fired when                                                                                              |
| ------------------------------------------------------------- | ------------ | --------------- | ------------------------------------------------------------------------------------------------------- |
| `gs-before-open` / `gs-open` / `gs-before-close` / `gs-close` | the row      | `{ open }`      | People open or close a row (they bubble; listen on the treegrid). The before-events are cancelable.     |
| `gs-select`                                                   | the treegrid | `{ row }`       | People change the selection.                                                                            |
| `gs-activate`                                                 | the treegrid | `{ row, cell }` | Enter on a row with no children, or on one of its cells without a widget (`cell` is `null` on the row). |

Nothing fires for changes made in code.

### Slots and parts

- `gs-treegrid`: the default slot holds the top-level rows; part `base` (the grid, which
  scrolls).
- `gs-treegrid-row`: its cells, then its child rows, go in directly (no `slot` attributes);
  parts `base`, `row`, and `group`.
- `gs-treegrid-cell`: its content goes in directly; parts `base`, `toggle` (the chevron),
  `spacer`, `busy`, and `content`.

### CSS custom properties

| Token                               | Falls back to               |
| ----------------------------------- | --------------------------- |
| `--gs-treegrid-columns`             | one `auto` column per cell  |
| `--gs-treegrid-max-block-size`      | `none`                      |
| `--gs-treegrid-radius`              | `--gs-radius-control`       |
| `--gs-treegrid-fg`                  | `--gs-color-text`           |
| `--gs-treegrid-bg`                  | `--gs-color-surface`        |
| `--gs-treegrid-header-fg`           | `--gs-color-text`           |
| `--gs-treegrid-header-bg`           | `--gs-color-surface-raised` |
| `--gs-treegrid-border-color`        | `--gs-color-border-subtle`  |
| `--gs-treegrid-border-width`        | `--gs-border-width`         |
| `--gs-treegrid-bg-hover`            | `--gs-color-surface-hover`  |
| `--gs-treegrid-bg-selected`         | `--gs-color-action-bg`      |
| `--gs-treegrid-fg-selected`         | `--gs-color-action-fg`      |
| `--gs-treegrid-fg-disabled`         | `--gs-color-disabled-fg`    |
| `--gs-treegrid-indent`              | `--gs-space-6` (24px)       |
| `--gs-treegrid-cell-padding-block`  | `--gs-space-2`              |
| `--gs-treegrid-cell-padding-inline` | `--gs-space-3`              |
| `--gs-treegrid-row-min-size`        | `--gs-target-size-min`      |
| `--gs-treegrid-chevron-size`        | `--gs-control-size`         |
| `--gs-treegrid-focus-ring-color`    | `--gs-focus-ring-color`     |
| `--gs-treegrid-focus-ring-width`    | `--gs-focus-ring-width`     |
| `--gs-treegrid-focus-ring-offset`   | `--gs-focus-ring-offset`    |

## API: gs-treegrid-row

The rows' own API (generated from the manifest on the docs site):

| Property   | Attribute  | Type               | Default | Description                                             |
| ---------- | ---------- | ------------------ | ------- | ------------------------------------------------------- |
| `open`     | `open`     | `boolean`          | `false` | Its child rows are shown. Reflects.                     |
| `selected` | `selected` | `boolean`          | `false` | Selected (when the treegrid has `selection`). Reflects. |
| `disabled` | `disabled` | `boolean`          | `false` | Reachable, but can't be selected or activated.          |
| `branch`   | `branch`   | `boolean`          | `false` | A row whose child rows aren't loaded yet.               |
| `busy`     | `busy`     | `boolean`          | `false` | Its child rows are loading.                             |
| `header`   | `header`   | `boolean`          | `false` | The column header row; counts on the first row only.    |
| `level`    | none       | `number`           | n/a     | Read-only: 1 for top-level rows.                        |
| `rows`     | none       | `GsTreegridRow[]`  | n/a     | Read-only: its child rows.                              |
| `cells`    | none       | `GsTreegridCell[]` | n/a     | Read-only: its cells.                                   |

Methods: `show()`, `hide()`, and `toggle(force?)` open and close it without events; `focus()`
focuses the row.

## API: gs-treegrid-cell

The cells' own API (generated from the manifest on the docs site):

| Property    | Attribute    | Type      | Default | Description                                    |
| ----------- | ------------ | --------- | ------- | ---------------------------------------------- |
| `rowHeader` | `row-header` | `boolean` | `false` | The row's header cell (`rowheader`). Reflects. |

## Accessibility notes

- **Roles:** a `treegrid` of `row`s holding `gridcell`s, with `columnheader`s in the header row
  and `rowheader`s where you set `row-header`. Child rows are reported as rows of the same grid
  (ARIA doesn't allow rows inside rows), with their level, position ("2 of 3"), and set size
  declared on every row.
- **Rows:** a row's name is its cells' text, which screen readers read when the row has focus.
  Rows with children are announced as expanded or collapsed; others have no expanded state. A
  closed row's children are hidden from screen readers and the keyboard.
- **Focus:** one Tab stop, which roves between rows and cells. Closing a row with focus inside it
  moves focus to the row; removing the focused row moves focus to the row now in its place.
- **Widgets:** a cell's single widget takes the cell's focus. Tab reaches only the focused row's
  widgets; Gesso sets `tabindex="-1"` on widgets in other rows and puts your own value back when
  their row is focused or when they leave the treegrid.
- **Selection:** never follows focus. Selected rows have a solid background in the action
  color, at least 3:1 against the grid (not color alone). Links and buttons in a selected row
  sit on that color: check their contrast if you restyle them.
- **Lazy loading:** a `branch` row is announced as collapsed before its children load, and as busy
  while `busy` is set.
- **Name:** `labelledby` (a visible heading) or `label`. An `aria-label` on the element itself
  isn't used.
- **Screen reader support for treegrids varies** more than for tables or trees, above all on
  phones and tablets (APG's example warns about it too). Prefer a [Table](/components/table/) or a
  [Tree view](/components/treeview/) when the data allows.
- **Forced colors:** selected rows use the system highlight colors; borders and focus rings use the
  text color; chevrons follow the text color.
- **Reduced motion:** the chevron turns instantly; nothing else moves.

## Known limits

- No sorting, cell spans, editing, virtualization (every row is in the page), or selection of
  single cells or columns.
- Rows are focused first; there is no cells-only mode.
- Widgets that use the arrow keys or typing (text fields, selects, sliders, comboboxes, menu
  buttons) aren't supported in cells.
- Every row needs the same number of cells.

## Do and don't

| Do                                                                        | Don't                                                         |
| ------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Name every treegrid with a visible heading (`labelledby`) or `label`.     | Leave a treegrid unnamed.                                     |
| Add a `header` row, and mark each row's main cell `row-header`.           | Leave columns without headers.                                |
| Use a treegrid for rows with child rows, several columns, and actions.    | Use one when a Table or a Tree view would do.                 |
| Put at most one widget in most cells, named so it makes sense on its own. | Put text fields, selects, or sliders in cells.                |
| Use `branch` and `busy` for child rows that load later.                   | Leave a row that will have children looking like it has none. |
| Listen for `gs-activate` and `gs-select`.                                 | Expect events when your code sets `open` or `selected`.       |
