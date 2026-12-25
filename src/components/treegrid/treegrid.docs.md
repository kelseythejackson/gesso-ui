# Treegrid

`<sta-treegrid>` shows rows of cells, such as messages, files, or tasks, where any row can
open to show child rows. People move through it by row and by cell, open and close rows, and use
links or buttons inside cells. It implements the
[WAI-ARIA APG Treegrid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/), following
its [e-mail inbox example](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/examples/treegrid-1/)
with rows focused first.

Rows are `<sta-treegrid-row>` elements, nested the way the hierarchy is: a row holds its
`<sta-treegrid-cell>`s, then its child rows. The columns line up at every level.

Specification and design decisions: [`treegrid.spec.md`](./treegrid.spec.md).

```html
<!-- example: hero -->
<sta-treegrid label="Harbour office drive" selection="single">
  <sta-treegrid-row header>
    <sta-treegrid-cell>Name</sta-treegrid-cell>
    <sta-treegrid-cell>Size</sta-treegrid-cell>
    <sta-treegrid-cell>Edited</sta-treegrid-cell>
  </sta-treegrid-row>
  <sta-treegrid-row open>
    <sta-treegrid-cell row-header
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
      Bookings</sta-treegrid-cell
    >
    <sta-treegrid-cell>3 files</sta-treegrid-cell>
    <sta-treegrid-cell>Today</sta-treegrid-cell>
    <sta-treegrid-row selected>
      <sta-treegrid-cell row-header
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
        Berth plan.pdf</sta-treegrid-cell
      >
      <sta-treegrid-cell>1.4 MB</sta-treegrid-cell>
      <sta-treegrid-cell>Today, Grace Hopper</sta-treegrid-cell>
    </sta-treegrid-row>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header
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
        Waiting list.xlsx</sta-treegrid-cell
      >
      <sta-treegrid-cell>220 KB</sta-treegrid-cell>
      <sta-treegrid-cell>Monday, Sam Rivera</sta-treegrid-cell>
    </sta-treegrid-row>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header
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
        Visitor form.pdf</sta-treegrid-cell
      >
      <sta-treegrid-cell>96 KB</sta-treegrid-cell>
      <sta-treegrid-cell>2 December</sta-treegrid-cell>
    </sta-treegrid-row>
  </sta-treegrid-row>
  <sta-treegrid-row>
    <sta-treegrid-cell row-header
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
      Invoices</sta-treegrid-cell
    >
    <sta-treegrid-cell>48 files</sta-treegrid-cell>
    <sta-treegrid-cell>Yesterday</sta-treegrid-cell>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header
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
        November.pdf</sta-treegrid-cell
      >
      <sta-treegrid-cell>310 KB</sta-treegrid-cell>
      <sta-treegrid-cell>Yesterday, Ada Moreno</sta-treegrid-cell>
    </sta-treegrid-row>
  </sta-treegrid-row>
</sta-treegrid>
```

## Usage

With a bundler:

```js
import 'staple-ui/treegrid'; // registers <sta-treegrid>, <sta-treegrid-row>, <sta-treegrid-cell>
```

```html
<sta-treegrid label="Inbox">
  <sta-treegrid-row header>
    <sta-treegrid-cell>Subject</sta-treegrid-cell>
    <sta-treegrid-cell>From</sta-treegrid-cell>
  </sta-treegrid-row>
  <sta-treegrid-row open>
    <sta-treegrid-cell row-header>Launch plan</sta-treegrid-cell>
    <sta-treegrid-cell>Ana</sta-treegrid-cell>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>Re: Launch plan</sta-treegrid-cell>
      <sta-treegrid-cell>Ben</sta-treegrid-cell>
    </sta-treegrid-row>
  </sta-treegrid-row>
</sta-treegrid>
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
cell goes back to the row. Enter on a row with no children fires `sta-activate`.

```html
<!-- example: default -->
<sta-treegrid id="tg-default" label="Inbox">
  <sta-treegrid-row header>
    <sta-treegrid-cell>Subject</sta-treegrid-cell>
    <sta-treegrid-cell>From</sta-treegrid-cell>
    <sta-treegrid-cell>Received</sta-treegrid-cell>
  </sta-treegrid-row>
  <sta-treegrid-row open>
    <sta-treegrid-cell row-header>Lamp posts on pontoon C</sta-treegrid-cell>
    <sta-treegrid-cell><a href="mailto:grace@example.com">Grace Hopper</a></sta-treegrid-cell>
    <sta-treegrid-cell>Today</sta-treegrid-cell>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>Re: Lamp posts on pontoon C</sta-treegrid-cell>
      <sta-treegrid-cell><a href="mailto:sam@example.com">Sam Rivera</a></sta-treegrid-cell>
      <sta-treegrid-cell>Today</sta-treegrid-cell>
    </sta-treegrid-row>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>Re: Lamp posts on pontoon C</sta-treegrid-cell>
      <sta-treegrid-cell><a href="mailto:kai@example.com">Kai Tanaka</a></sta-treegrid-cell>
      <sta-treegrid-cell>Today</sta-treegrid-cell>
    </sta-treegrid-row>
  </sta-treegrid-row>
  <sta-treegrid-row>
    <sta-treegrid-cell row-header>Winter rates</sta-treegrid-cell>
    <sta-treegrid-cell><a href="mailto:ada@example.com">Ada Moreno</a></sta-treegrid-cell>
    <sta-treegrid-cell>Monday</sta-treegrid-cell>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>Re: Winter rates</sta-treegrid-cell>
      <sta-treegrid-cell><a href="mailto:grace@example.com">Grace Hopper</a></sta-treegrid-cell>
      <sta-treegrid-cell>Tuesday</sta-treegrid-cell>
    </sta-treegrid-row>
  </sta-treegrid-row>
</sta-treegrid>
<p id="tg-default-out">Press Enter on a reply.</p>
<script>
  document.querySelector('#tg-default').addEventListener('sta-activate', (event) => {
    const [subject, from] = event.detail.row.cells;
    document.querySelector('#tg-default-out').textContent =
      `Opened "${subject.textContent.trim()}" from ${from.textContent.trim()}.`;
  });
</script>
```

A cell holding one link or button passes focus to it, so Enter follows the link.

### Single selection

With `selection="single"`, Space, Enter on a row with no children, or a click selects a row.
Moving with the arrow keys doesn't change the selection. `sta-select` tells you a row was
chosen; `selectedRows` lists it.

```html
<!-- example: single -->
<sta-treegrid id="tg-single" label="Winter works" selection="single">
  <sta-treegrid-row header>
    <sta-treegrid-cell>Task</sta-treegrid-cell>
    <sta-treegrid-cell>Owner</sta-treegrid-cell>
    <sta-treegrid-cell>Due</sta-treegrid-cell>
  </sta-treegrid-row>
  <sta-treegrid-row open>
    <sta-treegrid-cell row-header>Pontoon C repairs</sta-treegrid-cell>
    <sta-treegrid-cell>Grace Hopper</sta-treegrid-cell>
    <sta-treegrid-cell>January</sta-treegrid-cell>
    <sta-treegrid-row selected>
      <sta-treegrid-cell row-header>Replace decking</sta-treegrid-cell>
      <sta-treegrid-cell>Sam Rivera</sta-treegrid-cell>
      <sta-treegrid-cell>12 January</sta-treegrid-cell>
    </sta-treegrid-row>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>New lamp posts</sta-treegrid-cell>
      <sta-treegrid-cell>Kai Tanaka</sta-treegrid-cell>
      <sta-treegrid-cell>20 January</sta-treegrid-cell>
    </sta-treegrid-row>
  </sta-treegrid-row>
  <sta-treegrid-row>
    <sta-treegrid-cell row-header>Dredge the channel</sta-treegrid-cell>
    <sta-treegrid-cell>Ada Moreno</sta-treegrid-cell>
    <sta-treegrid-cell>February</sta-treegrid-cell>
  </sta-treegrid-row>
</sta-treegrid>
<p id="tg-single-out">Selected: Replace decking</p>
<script>
  {
    const grid = document.querySelector('#tg-single');
    grid.addEventListener('sta-select', () => {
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
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Share files with the auditor</strong>
  <sta-treegrid id="tg-share" label="Files to share" selection="multiple">
    <sta-treegrid-row header>
      <sta-treegrid-cell>Name</sta-treegrid-cell>
      <sta-treegrid-cell>Size</sta-treegrid-cell>
    </sta-treegrid-row>
    <sta-treegrid-row open>
      <sta-treegrid-cell row-header>Reports</sta-treegrid-cell>
      <sta-treegrid-cell>3 files</sta-treegrid-cell>
      <sta-treegrid-row selected>
        <sta-treegrid-cell row-header>Accounts 2025.pdf</sta-treegrid-cell>
        <sta-treegrid-cell>2 MB</sta-treegrid-cell>
      </sta-treegrid-row>
      <sta-treegrid-row selected>
        <sta-treegrid-cell row-header>Berth income.xlsx</sta-treegrid-cell>
        <sta-treegrid-cell>640 KB</sta-treegrid-cell>
      </sta-treegrid-row>
      <sta-treegrid-row disabled>
        <sta-treegrid-cell row-header>Salaries.pdf (restricted)</sta-treegrid-cell>
        <sta-treegrid-cell>1 MB</sta-treegrid-cell>
      </sta-treegrid-row>
    </sta-treegrid-row>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>Notes.txt</sta-treegrid-cell>
      <sta-treegrid-cell>4 KB</sta-treegrid-cell>
    </sta-treegrid-row>
  </sta-treegrid>
  <div class="sta-cluster sta-gap--2">
    <sta-button id="tg-share-button" variant="primary">Share 2 files</sta-button>
    <sta-button>Cancel</sta-button>
  </div>
</section>
<script>
  {
    const grid = document.querySelector('#tg-share');
    grid.addEventListener('sta-select', () => {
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
<sta-treegrid id="tg-widgets" label="Pontoon alerts">
  <sta-treegrid-row header>
    <sta-treegrid-cell>Pontoon</sta-treegrid-cell>
    <sta-treegrid-cell>Notify</sta-treegrid-cell>
    <sta-treegrid-cell>Actions</sta-treegrid-cell>
  </sta-treegrid-row>
  <sta-treegrid-row open>
    <sta-treegrid-cell row-header>Pontoon C</sta-treegrid-cell>
    <sta-treegrid-cell
      ><sta-switch label="Notify about Pontoon C" checked></sta-switch
    ></sta-treegrid-cell>
    <sta-treegrid-cell>
      <sta-button>Open</sta-button>
      <sta-button>Archive</sta-button>
    </sta-treegrid-cell>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>Berth C12</sta-treegrid-cell>
      <sta-treegrid-cell
        ><sta-switch label="Notify about Berth C12" checked></sta-switch
      ></sta-treegrid-cell>
      <sta-treegrid-cell><sta-button>Open</sta-button></sta-treegrid-cell>
    </sta-treegrid-row>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>Berth C14</sta-treegrid-cell>
      <sta-treegrid-cell
        ><sta-switch label="Notify about Berth C14"></sta-switch
      ></sta-treegrid-cell>
      <sta-treegrid-cell><sta-button>Open</sta-button></sta-treegrid-cell>
    </sta-treegrid-row>
  </sta-treegrid-row>
  <sta-treegrid-row>
    <sta-treegrid-cell row-header>Pontoon D</sta-treegrid-cell>
    <sta-treegrid-cell><sta-switch label="Notify about Pontoon D"></sta-switch></sta-treegrid-cell>
    <sta-treegrid-cell><sta-button>Open</sta-button></sta-treegrid-cell>
  </sta-treegrid-row>
</sta-treegrid>
```

Give each widget a name that makes sense on its own ("Notify about Tokens", not "Notify"), since
people may reach it without hearing its row. Widgets that use the arrow keys or typing (text
fields, selects, sliders, menu buttons) aren't supported in cells.

### Loading child rows when a row opens

Mark a row `branch` when its children aren't there yet. When it opens (`sta-open`), set `busy`,
add the rows, then clear `busy`. Screen readers hear it as collapsed before it loads, and as busy
while it loads.

```html
<!-- example: lazy -->
<sta-treegrid id="tg-lazy" label="Chandlery orders">
  <sta-treegrid-row header>
    <sta-treegrid-cell>Order</sta-treegrid-cell>
    <sta-treegrid-cell>Total</sta-treegrid-cell>
  </sta-treegrid-row>
  <sta-treegrid-row branch data-lines="Mooring line, 12 m × 2|$96;Fender, cylinder|$24">
    <sta-treegrid-cell row-header>Order 1042 · Sam Rivera</sta-treegrid-cell>
    <sta-treegrid-cell>$120</sta-treegrid-cell>
  </sta-treegrid-row>
  <sta-treegrid-row branch data-lines="Boat hook|$32;Throw line|$16">
    <sta-treegrid-cell row-header>Order 1043 · Ada Moreno</sta-treegrid-cell>
    <sta-treegrid-cell>$48</sta-treegrid-cell>
  </sta-treegrid-row>
  <sta-treegrid-row branch data-lines="Boat hook|$32">
    <sta-treegrid-cell row-header>Order 1044 · Kai Tanaka</sta-treegrid-cell>
    <sta-treegrid-cell>$32</sta-treegrid-cell>
  </sta-treegrid-row>
</sta-treegrid>
<script>
  document.querySelector('#tg-lazy').addEventListener('sta-open', (event) => {
    const row = event.target;
    if (row.rows.length > 0) return; // already loaded
    row.busy = true;
    setTimeout(() => {
      // A stand-in for fetch(): each order's lines are in its data-lines attribute.
      for (const line of row.dataset.lines.split(';')) {
        const [item, price] = line.split('|');
        const child = document.createElement('sta-treegrid-row');
        child.innerHTML = `<sta-treegrid-cell row-header>${item}</sta-treegrid-cell><sta-treegrid-cell>${price}</sta-treegrid-cell>`;
        row.append(child);
      }
      row.busy = false;
    }, 600);
  });
</script>
```

### Column sizes, scrolling, and opening everything

Columns size to their content by default. Set `--sta-treegrid-columns` to any grid column
template to size them yourself, and `--sta-treegrid-max-block-size` to make the treegrid
scroll; Page Down and Page Up then move a screenful. `expandAll()` and `collapseAll()` open or
close every row, without events. A heading names this one through `labelledby`, and the
`sta-width--full` utility class lets it fill the width its `fr` columns share.

```html
<!-- example: controlled -->
<style>
  #tg-outline {
    --sta-treegrid-columns: minmax(12rem, 2fr) 1fr 6rem;
    --sta-treegrid-max-block-size: 16rem;
  }
</style>
<p>
  <sta-button id="tg-open-all">Open all</sta-button>
  <sta-button id="tg-close-all">Close all</sta-button>
</p>
<h3 id="tg-outline-heading">Budget</h3>
<sta-treegrid id="tg-outline" class="sta-width--full" labelledby="tg-outline-heading">
  <sta-treegrid-row header>
    <sta-treegrid-cell>Line</sta-treegrid-cell>
    <sta-treegrid-cell>Team</sta-treegrid-cell>
    <sta-treegrid-cell>Amount</sta-treegrid-cell>
  </sta-treegrid-row>
  <sta-treegrid-row>
    <sta-treegrid-cell row-header>People</sta-treegrid-cell>
    <sta-treegrid-cell>All</sta-treegrid-cell>
    <sta-treegrid-cell>€640k</sta-treegrid-cell>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>Salaries</sta-treegrid-cell>
      <sta-treegrid-cell>All</sta-treegrid-cell>
      <sta-treegrid-cell>€580k</sta-treegrid-cell>
    </sta-treegrid-row>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>Training</sta-treegrid-cell>
      <sta-treegrid-cell>All</sta-treegrid-cell>
      <sta-treegrid-cell>€60k</sta-treegrid-cell>
    </sta-treegrid-row>
  </sta-treegrid-row>
  <sta-treegrid-row>
    <sta-treegrid-cell row-header>Tools</sta-treegrid-cell>
    <sta-treegrid-cell>Engineering</sta-treegrid-cell>
    <sta-treegrid-cell>€90k</sta-treegrid-cell>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>Hosting</sta-treegrid-cell>
      <sta-treegrid-cell>Engineering</sta-treegrid-cell>
      <sta-treegrid-cell>€55k</sta-treegrid-cell>
    </sta-treegrid-row>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>Licenses</sta-treegrid-cell>
      <sta-treegrid-cell>Engineering</sta-treegrid-cell>
      <sta-treegrid-cell>€35k</sta-treegrid-cell>
    </sta-treegrid-row>
  </sta-treegrid-row>
  <sta-treegrid-row>
    <sta-treegrid-cell row-header>Travel</sta-treegrid-cell>
    <sta-treegrid-cell>Sales</sta-treegrid-cell>
    <sta-treegrid-cell>€40k</sta-treegrid-cell>
  </sta-treegrid-row>
</sta-treegrid>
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
    --sta-treegrid-header-bg: #111d45;
    --sta-treegrid-header-fg: #ffffff;
    --sta-treegrid-bg-selected: #1c43b3;
    --sta-treegrid-fg-selected: #ffffff;
    --sta-treegrid-cell-padding-block: 0.25rem;
    --sta-treegrid-radius: 0;
  }
</style>
<div class="tg-themed">
  <sta-treegrid label="Departments" selection="single">
    <sta-treegrid-row header>
      <sta-treegrid-cell>Department</sta-treegrid-cell>
      <sta-treegrid-cell>People</sta-treegrid-cell>
    </sta-treegrid-row>
    <sta-treegrid-row open>
      <sta-treegrid-cell row-header>Engineering</sta-treegrid-cell>
      <sta-treegrid-cell>42</sta-treegrid-cell>
      <sta-treegrid-row selected>
        <sta-treegrid-cell row-header>Platform</sta-treegrid-cell>
        <sta-treegrid-cell>12</sta-treegrid-cell>
      </sta-treegrid-row>
    </sta-treegrid-row>
    <sta-treegrid-row>
      <sta-treegrid-cell row-header>Marketing</sta-treegrid-cell>
      <sta-treegrid-cell>9</sta-treegrid-cell>
    </sta-treegrid-row>
  </sta-treegrid>
</div>
```

When you change colors, check that text meets 4.5:1 on the header and selected rows, and the focus
outline 3:1.

## Keyboard

On a row:

| Key                                         | Action                                                                                                  |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Tab / Shift + Tab                           | Into the treegrid (the selected row, else the first); the row's widgets; out                            |
| Right                                       | Closed row: opens it. Open row, or no children: its first cell                                          |
| Left                                        | Open row: closes it. Otherwise: its parent row                                                          |
| Down / Up                                   | Next / previous visible row                                                                             |
| Page Down / Page Up                         | A screenful of rows down / up                                                                           |
| Home / End, Control + Home / End            | First / last visible row                                                                                |
| Enter                                       | Row with children: opens or closes it. Otherwise: `sta-activate` (selects it first, with one selection) |
| Space                                       | One selection: selects. Several: adds or removes                                                        |
| Shift + Down / Up                           | Several: move and select                                                                                |
| Shift + Space                               | Several: select from the last selected row to here                                                      |
| Control + Shift + Home / End (Command, Mac) | Several: select to the first / last visible row                                                         |
| Control + A (Command + A, Mac)              | Several: select all, or clear all                                                                       |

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

### `sta-treegrid`

| Property       | Attribute    | Type                               | Default  | Description                                                |
| -------------- | ------------ | ---------------------------------- | -------- | ---------------------------------------------------------- |
| `label`        | `label`      | `string`                           | none     | The treegrid's name, when there's no visible heading.      |
| `labelledby`   | `labelledby` | `string`                           | none     | The ID of a visible heading that names the treegrid; wins. |
| `selection`    | `selection`  | `'none' \| 'single' \| 'multiple'` | `'none'` | Whether rows can be selected. Reflects.                    |
| `rows`         | none         | `StaTreegridRow[]`                 | n/a      | Read-only: every row (not the header row), in order.       |
| `visibleRows`  | none         | `StaTreegridRow[]`                 | n/a      | Read-only: the rows people can reach (inside open rows).   |
| `selectedRows` | none         | `StaTreegridRow[]`                 | n/a      | Read-only: the selected rows, in order.                    |

Methods: `expandAll()` and `collapseAll()`, without events.

### Events

| Event                                                             | On           | Detail          | Fired when                                                                                              |
| ----------------------------------------------------------------- | ------------ | --------------- | ------------------------------------------------------------------------------------------------------- |
| `sta-before-open` / `sta-open` / `sta-before-close` / `sta-close` | the row      | `{ open }`      | People open or close a row (they bubble; listen on the treegrid). The before-events are cancelable.     |
| `sta-select`                                                      | the treegrid | `{ row }`       | People change the selection.                                                                            |
| `sta-activate`                                                    | the treegrid | `{ row, cell }` | Enter on a row with no children, or on one of its cells without a widget (`cell` is `null` on the row). |

Nothing fires for changes made in code.

### Slots and parts

- `sta-treegrid`: the default slot holds the top-level rows; part `base` (the grid, which
  scrolls).
- `sta-treegrid-row`: its cells, then its child rows, go in directly (no `slot` attributes);
  parts `base`, `row`, and `group`.
- `sta-treegrid-cell`: its content goes in directly; parts `base`, `toggle` (the chevron),
  `spacer`, `busy`, and `content`.

### CSS custom properties

| Token                                | Falls back to                |
| ------------------------------------ | ---------------------------- |
| `--sta-treegrid-columns`             | one `auto` column per cell   |
| `--sta-treegrid-max-block-size`      | `none`                       |
| `--sta-treegrid-radius`              | `--sta-radius-control`       |
| `--sta-treegrid-fg`                  | `--sta-color-text`           |
| `--sta-treegrid-bg`                  | `--sta-color-surface`        |
| `--sta-treegrid-header-fg`           | `--sta-color-text`           |
| `--sta-treegrid-header-bg`           | `--sta-color-surface-raised` |
| `--sta-treegrid-border-color`        | `--sta-color-border-subtle`  |
| `--sta-treegrid-border-width`        | `--sta-border-width`         |
| `--sta-treegrid-bg-hover`            | `--sta-color-surface-hover`  |
| `--sta-treegrid-bg-selected`         | `--sta-color-action-bg`      |
| `--sta-treegrid-fg-selected`         | `--sta-color-action-fg`      |
| `--sta-treegrid-fg-disabled`         | `--sta-color-disabled-fg`    |
| `--sta-treegrid-indent`              | `--sta-space-6` (24px)       |
| `--sta-treegrid-cell-padding-block`  | `--sta-space-2`              |
| `--sta-treegrid-cell-padding-inline` | `--sta-space-3`              |
| `--sta-treegrid-row-min-size`        | `--sta-target-size-min`      |
| `--sta-treegrid-chevron-size`        | `--sta-control-size`         |
| `--sta-treegrid-focus-ring-color`    | `--sta-focus-ring-color`     |
| `--sta-treegrid-focus-ring-width`    | `--sta-focus-ring-width`     |
| `--sta-treegrid-focus-ring-offset`   | `--sta-focus-ring-offset`    |

## API: sta-treegrid-row

The rows' own API (generated from the manifest on the docs site):

| Property   | Attribute  | Type                | Default | Description                                             |
| ---------- | ---------- | ------------------- | ------- | ------------------------------------------------------- |
| `open`     | `open`     | `boolean`           | `false` | Its child rows are shown. Reflects.                     |
| `selected` | `selected` | `boolean`           | `false` | Selected (when the treegrid has `selection`). Reflects. |
| `disabled` | `disabled` | `boolean`           | `false` | Reachable, but can't be selected or activated.          |
| `branch`   | `branch`   | `boolean`           | `false` | A row whose child rows aren't loaded yet.               |
| `busy`     | `busy`     | `boolean`           | `false` | Its child rows are loading.                             |
| `header`   | `header`   | `boolean`           | `false` | The column header row; counts on the first row only.    |
| `level`    | none       | `number`            | n/a     | Read-only: 1 for top-level rows.                        |
| `rows`     | none       | `StaTreegridRow[]`  | n/a     | Read-only: its child rows.                              |
| `cells`    | none       | `StaTreegridCell[]` | n/a     | Read-only: its cells.                                   |

Methods: `show()`, `hide()`, and `toggle(force?)` open and close it without events; `focus()`
focuses the row.

## API: sta-treegrid-cell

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
  widgets; Staple sets `tabindex="-1"` on widgets in other rows and puts your own value back when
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
| Listen for `sta-activate` and `sta-select`.                               | Expect events when your code sets `open` or `selected`.       |
