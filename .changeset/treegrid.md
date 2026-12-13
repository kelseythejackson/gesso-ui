---
'gesso-ui': minor
---

Add `<gs-treegrid>`, `<gs-treegrid-row>`, and `<gs-treegrid-cell>`, following the
WAI-ARIA APG Treegrid pattern. Rows nest the way the hierarchy does: a row holds its cells, then its
child rows, and the columns line up at every level through CSS subgrid. Each row's `row` role and
states sit on a shadow element (a row can't contain rows); level, position, and set size are
declared on every row. `header` on the first row gives column headers, and `row-header` a row's
header cell. One Tab stop roves over rows and cells (rows first): Right and Left open, close, and
move between the row and its cells; Up / Down keep the column; Page Up / Page Down, Home / End,
and Control + Home / End. A cell's single link or button takes its focus, and Tab walks the focused
row's widgets, then leaves (Gesso sets `tabindex="-1"` on widgets in other rows and gives the
author's value back). Rows use the open contract (`open`, cancelable `gs-before-open` /
`gs-before-close`, `gs-open` / `gs-close` bubbling from the row); focus inside a closing
row moves to it. `selection="single"` or `"multiple"` (Treeview's keys and clicks);
`gs-select` (`{ row }`) and `gs-activate` (`{ row, cell }`). `branch` and `busy` for child
rows that load on open. Themed with `--gs-treegrid-*` tokens. Adds the `gesso-ui/treegrid`
export.
