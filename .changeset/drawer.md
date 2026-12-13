---
'gesso-ui': minor
---

Add `<gs-drawer>`: a modal panel that slides in from an edge of the screen, for navigation,
filters, or details, following the WAI-ARIA APG Dialog (Modal) pattern. It wraps the native
`<dialog>` exactly as `<gs-dialog>` does, with the same API (`open`, `label`, `light-dismiss`,
the `heading`, default, and `footer` slots, `gs-before-close` and `gs-close`), and differs
only in position, size, and motion. `placement` is `end` (default), `start`, `top`, or `bottom`;
`start` and `end` follow the writing direction. The panel respects the screen's safe areas.
Adds the `gesso-ui/drawer` export.
