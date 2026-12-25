---
'staple-ui': minor
---

Every component has a new built-in look, in light and dark: neutral grays on white with a blue
accent, in place of warm paper with a magenta one. No token, part, or attribute was renamed or
removed, but the values changed, so pages that don't set their own colors will look different.

- Color: `--sta-color-action-*`, `--sta-color-selected-*`, `--sta-color-link`, and
  `--sta-focus-ring-color` are blue; visited links are purple; surfaces, text, borders, and the
  status tones are neutral. Every pair meets WCAG 2.2 AA.
- Corners are smaller: `--sta-radius-box` and `--sta-radius-tab` are 4px, `--sta-radius-control` 6px,
  `--sta-radius-popup` and `--sta-radius-panel` 8px. `<sta-accordion>` now takes its corners from
  `--sta-radius-panel` instead of `--sta-radius-box`, so it matches `<sta-card>` and `<sta-alert>`.
- `--sta-shadow-control` (the selected `<sta-tab>`) is a soft shadow instead of a hard edge, and the
  `<sta-switch>` thumb (`--sta-size-switch-thumb`) is 16px instead of 18px.
- Adds `--sta-color-purple-300` and `--sta-color-purple-600`. The `--sta-color-magenta-*` scale is
  still there but no longer used. To keep the old light accent:

  ```css
  :root {
    --sta-color-action-bg: var(--sta-color-magenta-600);
    --sta-color-action-bg-hover: var(--sta-color-magenta-700);
    --sta-color-action-bg-pressed: var(--sta-color-magenta-800);
    --sta-color-selected-bg: var(--sta-color-magenta-100);
    --sta-color-selected-fg: var(--sta-color-magenta-800);
    --sta-color-link: var(--sta-color-magenta-600);
    --sta-color-link-visited: var(--sta-color-magenta-800);
    --sta-focus-ring-color: var(--sta-color-magenta-600);
  }
  ```
