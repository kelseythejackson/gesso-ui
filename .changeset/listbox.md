---
'gesso-ui': minor
---

Add `<gs-listbox>` and `<gs-option-group>`, following the WAI-ARIA APG Listbox pattern: a
list that stays open, from which people select one option or, with `multiple`, several. Uses the
same `<gs-option>` as Select. With one selection the arrow keys select as they move
(`activation="manual"` makes them only move, with Space or Enter to select). With `multiple`, the
APG's recommended keys work the same in every browser: Space toggles, Shift + arrows and Shift +
Space extend, Control / Command + Shift + Home / End select to an end, and Control / Command + A
selects all. A click toggles, and Shift + click selects a range. Options can be grouped under
visible headings. Form-associated: one entry per selected option, `required`, reset, and restore;
native-shaped `input` and `change`. Themed with `--gs-listbox-*` tokens and the new
`--gs-size-listbox`. Adds the `gesso-ui/listbox` export. Select's list movement now lives in a
shared internal module, with no change to Select's behavior.
