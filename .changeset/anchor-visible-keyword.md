---
'gesso-ui': patch
---

Tooltip, Popover, Select, Combobox, Menu Button, and Color Picker no longer make Chromium log that
`position-visibility: anchors-visible` is deprecated: the popup uses `anchor-visible` wherever the
browser supports it, and the old keyword only in Firefox.
