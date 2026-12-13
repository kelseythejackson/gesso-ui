---
'gesso-ui': minor
---

Add `<gs-dialog>`, following the WAI-ARIA APG Dialog (Modal) pattern, built on the native
`<dialog>` opened with `showModal()`: the page behind is inert, Escape closes it, and focus
returns to the element that opened it. A `heading` slot names it (or `label`), a built-in close
button can be renamed (`close-label`) or removed (`no-close-button`), `light-dismiss` lets a
backdrop click close it, and a `<form method="dialog">` inside closes it with the submit button's
value as `returnValue`. A body with nothing focusable becomes a Tab stop while it scrolls. User
closes fire a cancelable `gs-before-close`, then `gs-close`; `requestClose(value)` closes
it as the user would. Adds the `--gs-color-backdrop` and `--gs-size-dialog` tokens and
the `gesso-ui/dialog` export.
