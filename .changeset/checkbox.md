---
'gesso-ui': minor
---

Add `<gs-checkbox>`: native `<input type="checkbox">` in shadow DOM following the WAI-ARIA
APG Checkbox pattern. Checked, unchecked, and mixed (`indeterminate`) states; form-associated
(`name`, `value`, `required`, `checked` attribute as the default state, reset and restore) with
the native validation API; `change` event; `label` for checkboxes without visible text; parts
and `--gs-checkbox-*` tokens. Adds the semantic token `--gs-control-size` and the
`gesso-ui/checkbox` export.
