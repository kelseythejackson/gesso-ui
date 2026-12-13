---
'gesso-ui': minor
---

Add `<gs-spinbutton>`, following the WAI-ARIA APG Spinbutton pattern with a native
`<input type="number">` in the same field as `<gs-input>` (label, hint, error, `start` /
`end` adornments). `value` is a number, or `null` when empty; `min`, `max`, and `step` work as on a
native number field, including validation. Gesso adds Home and End (to the limits), Page Up and
Page Down (`page-step`, default a tenth of the range), − and + buttons named by `decrement-label`
/ `increment-label` (out of the Tab order, marked unavailable at a limit, `no-buttons` to hide
them), an announcement when a button is pressed from outside the field, `valueFormatter` words
for screen readers, and a field the mouse wheel doesn't change. Form-associated: submits the
number as typed; reset and restore; Enter submits. Themed with `--gs-spinbutton-*` tokens,
each falling back to the matching Input token, and a new `--gs-size-spinbutton` width token.
Adds the `gesso-ui/spinbutton` export.

Input: its field now comes from an internal text field shared with Spinbutton (no API change).
Enter now submits a form whose default button is a `<gs-button type="submit">`; before, it
did nothing.
