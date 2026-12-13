---
'gesso-ui': minor
---

Add `<gs-tree>` and `<gs-tree-item>`, following the WAI-ARIA APG Tree View pattern. Items
nest the way the tree does; an item's own text is its label and its child items go into a shadow
`group`, so names stay the item's own and levels are right. Level, position, and set size are
declared on every item. One Tab stop (roving tabindex); Up / Down, Right (open, then into), Left
(close, then to the parent), Home / End, type-ahead, and `*`. Branches use the open contract
(`open`, cancelable `gs-before-open` / `gs-before-close`, `gs-open` / `gs-close`
bubbling from the item); focus inside a closing branch moves to it. `selection="single"` (Enter,
Space, or a click selects; selection doesn't follow focus) or `"multiple"` (Listbox's keys and
clicks); `gs-select` and `gs-activate` (`{ item }`). `branch` and `busy` for children that
load on open; `disabled` items are reachable but not selectable. Themed with `--gs-tree-*`
tokens. Adds the `gesso-ui/treeview` export.
