---
'gesso-ui': minor
---

Hints, errors, and read-only on more form controls:

- `<gs-select>`, `<gs-listbox>`, `<gs-checkbox>`, and `<gs-switch>` take a `hint` attribute and a
  `hint` slot (the slot wins, for markup) and an `error` attribute, as the text fields do. The
  hint and error describe the control, read hint first; a `<gs-tooltip>` on it is read after
  both. `error` shows at once and blocks the form while set; the browser's own message waits
  until the user has changed the control or a submit failed. New parts `hint`, `error`, and
  `error-icon`; new tokens `--gs-<name>-hint-fg`, `--gs-<name>-error-fg`, and
  `--gs-<name>-border-color-invalid`.
- `<gs-slider>` and `<gs-multi-thumb-slider>` take `error`, with the `error` and `error-icon`
  parts and `--gs-<name>-error-fg`.
- `<gs-checkbox>`, `<gs-switch>`, `<gs-radio-group>`, `<gs-select>`, and `<gs-listbox>` take
  `readonly` (reflected): the control stays focusable and in the Tab order and is submitted, the
  user can't change it, and it isn't validated. Disabled wins over read-only. New tokens
  `--gs-<name>-bg-readonly`, and `--gs-<name>-bg-checked-readonly` for Checkbox, Switch, and
  Radio Group.

Fixes:

- A required `<gs-checkbox>` is no longer exposed as invalid before the user has done anything.
- A form reset now hides an error shown by `<gs-slider>` and `<gs-multi-thumb-slider>`.
- A `<gs-tooltip>` on a `<gs-switch>` no longer replaces the switch's description; on a
  `<gs-radio-group>`, it now describes the group instead of an element with no role.
