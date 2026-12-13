---
'gesso-ui': minor
---

Add `<gs-alert-dialog>`, following the WAI-ARIA APG Alert Dialog pattern: a modal native
`<dialog role="alertdialog">` whose message (the default slot) is its description. It shares
`<gs-dialog>`'s behavior and `--gs-dialog-*` tokens, without light dismiss, and gives
initial focus to the first footer control (put Cancel first). Adds the `gesso-ui/alert-dialog`
export.

Fix `<gs-dialog>` opened in the same task it was inserted: its footer controls couldn't take
initial focus and it had no name until a later render; a footer `<gs-button>` that hadn't
rendered yet couldn't take focus either.
