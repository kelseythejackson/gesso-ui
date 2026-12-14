---
'gesso-ui': patch
---

Dialog, Alert Dialog, Drawer, and Command Palette no longer close by themselves when `hide()` is followed quickly by `show()`. The browser's `close` event for the first close could arrive after the reopen and close the dialog again, firing `gs-close`.
