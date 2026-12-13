---
'gesso-ui': minor
---

Add `<gs-menu-button>`, `<gs-menu-item>`, and `<gs-menu-group>`, following the
WAI-ARIA APG Menu Button pattern. A native button (styled and themed like `<gs-button>`)
opens a `role="menu"` popup; Enter, Space, and the arrow keys open it, the arrows move through
items and wrap, Home and End go to the ends, typing jumps to an item, and Escape or Tab closes it.
Items can be actions, checkbox items, or radio items grouped by `<gs-menu-group label>`, with
`<hr>` separators, icons, and shortcut hints (`keyshortcuts` announces a real shortcut). Choosing
an item closes the menu and focuses the button before the item's `click` listeners run, then
fires `gs-select` with `{ item, value, checked }`. Themed with `--gs-button-*` and
`--gs-menu-*` tokens. Adds the `gesso-ui/menu-button` export.
