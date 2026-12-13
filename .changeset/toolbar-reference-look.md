---
'gesso-ui': minor
---

`<gs-toolbar>` has a new default look and an optional one-row layout.

- **New look:** a flat band in `--gs-color-surface-raised` with no border, 4px / 8px padding,
  and a 4px gap; separators are lighter (`--gs-color-border-subtle`) and stop 8px short of the
  row's edges. The token names are unchanged; their defaults changed (`--gs-toolbar-bg`,
  `-gap`, `-padding`, `-border-width`, `-separator-color`). Separators now use
  `--gs-border-width` rather than `--gs-toolbar-border-width`. To keep the old look, set
  `--gs-toolbar-bg: var(--gs-color-surface)`, `--gs-toolbar-border-width: 1px`,
  `--gs-toolbar-gap: var(--gs-space-2)`, `--gs-toolbar-padding: var(--gs-space-1)`,
  and `--gs-toolbar-separator-color: var(--gs-color-border)`.
- **Quiet buttons:** a `<gs-button>` or `<gs-menu-button>` with no `variant` inside a
  toolbar has no fill until hovered, its icons in the subtle text color, and a pressed toggle in
  the solid action color. A button with a `variant` keeps its look. A `<gs-copy-button>` in a
  toolbar is quiet too: no fill or edge, 40px tall, and its icon after the label.
- **`overflow="expand"`:** one row, with the controls that don't fit behind a "More controls"
  button (`more-label`, the new `moreControls` locale term) that shows them as more rows. Adds
  `open`, `show()`, `hide()`, `toggle()`, the read-only `overflowing`, the open-contract events,
  the `row`, `toggle`, and `overflow` parts, `:state(overflowing)`, and
  `--gs-toolbar-toggle-bg-open`.
- `<gs-button>`: new `--gs-button-fg-pressed`, a pressed toggle's text color.
