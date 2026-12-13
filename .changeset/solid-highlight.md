---
'gesso-ui': minor
---

**Breaking:** highlighted and selected list items are now a solid fill in the action color with
matching text, instead of a pale tint with a bar at the leading edge, and the bar's tokens are
removed. The background and text tokens now fall back to `--gs-color-action-bg` / `-fg`; if
you set them to a pale tint, pick a background with at least 3:1 contrast against the list.

- `<gs-select>`: the active option. Removes `--gs-select-option-indicator-color` and
  `-width`.
- `<gs-combobox>`: the active option. Removes `--gs-combobox-option-indicator-color` and
  `-width`.
- `<gs-command-palette>`: the active item, its description and shortcut hint included; an
  active disabled item shows a ring instead. Removes
  `--gs-command-palette-item-indicator-color` and `-width`.
- `<gs-menu-button>`: the focused item; a focused disabled item shows a ring instead. Removes
  `--gs-menu-item-indicator-color` and `-width`.
- `<gs-menubar>`: focused items in the bar and its menus, as Menu Button's.
- `<gs-tree>`: the selected row; its focus ring is drawn in the row's text color. Removes
  `--gs-tree-indicator-color` and `-width`.
- `<gs-treegrid>`: the selected row; its focus rings are drawn in the row's text color.
  Removes `--gs-treegrid-indicator-color` and `-width`.
