---
'gesso-ui': minor
---

Give the components a finished default look and make them easier to theme.

- **Ink palette:** the default token values are now black, white, and true grays (contrast for
  every pair is in the `src/tokens/tokens.css` header). Token names are unchanged. The
  `--gs-color-blue-*` scale is kept but no longer used by any semantic token.
- **Dark theme:** set `data-gs-theme="dark"`, `"light"`, or `"system"` on any element to
  choose the color roles for that subtree. Light stays the default.
- **New semantic tokens:** `--gs-color-surface-hover`, `-surface-inverse`, `-text-inverse`,
  `-border-subtle`, `-selected-bg`, `-selected-fg`; `--gs-radius-box`, `-control`,
  `-popup`; `--gs-font-weight-normal`, `-strong`; `--gs-indicator-width`;
  `--gs-motion-duration-short`, `-medium`, and `--gs-motion-easing` (0s under
  `prefers-reduced-motion: reduce`).
- **Motion that answers the user:** colors ease on hover and state changes, the switch thumb
  slides, and the checkbox checkmark draws in while you interact with it.
- **Select:** the active option is a tinted background with a bar at its inline-start edge,
  instead of a solid fill. The list has its own corners, border, and padding. New tokens:
  `--gs-select-listbox-border-color`, `-listbox-radius`, `-listbox-padding`,
  `-option-indicator-color`, `-option-indicator-width`, `-option-radius`.
  `--gs-select-radius` now sets only the trigger's corners.
- **Tooltip:** inverted colors (dark on a light page, light on a dark one).
- **Button, Disclosure:** labels use `--gs-font-weight-strong` (new
  `--gs-button-font-weight`, `--gs-disclosure-font-weight`). Disclosure's hover uses
  `--gs-color-surface-hover`.
- **Corners by role:** Button, Disclosure, and the Select trigger use `--gs-radius-control`
  (6px); Checkbox and Tooltip use `--gs-radius-box` (4px).
