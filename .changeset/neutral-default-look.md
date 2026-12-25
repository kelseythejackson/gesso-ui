---
'gesso-ui': minor
---

Every component has a new built-in look, in light and dark: neutral grays on white with a blue
accent, in place of warm paper with a magenta one. No token, part, or attribute was renamed or
removed, but the values changed, so pages that don't set their own colors will look different.

- Color: `--gs-color-action-*`, `--gs-color-selected-*`, `--gs-color-link`, and
  `--gs-focus-ring-color` are blue; visited links are purple; surfaces, text, borders, and the
  status tones are neutral. Every pair meets WCAG 2.2 AA.
- Corners are smaller: `--gs-radius-box` and `--gs-radius-tab` are 4px, `--gs-radius-control` 6px,
  `--gs-radius-popup` and `--gs-radius-panel` 8px. `<gs-accordion>` now takes its corners from
  `--gs-radius-panel` instead of `--gs-radius-box`, so it matches `<gs-card>` and `<gs-alert>`.
- `--gs-shadow-control` (the selected `<gs-tab>`) is a soft shadow instead of a hard edge, and the
  `<gs-switch>` thumb (`--gs-size-switch-thumb`) is 16px instead of 18px.
- Adds `--gs-color-purple-300` and `--gs-color-purple-600`. The `--gs-color-magenta-*` scale is
  still there but no longer used. To keep the old light accent:

  ```css
  :root {
    --gs-color-action-bg: var(--gs-color-magenta-600);
    --gs-color-action-bg-hover: var(--gs-color-magenta-700);
    --gs-color-action-bg-pressed: var(--gs-color-magenta-800);
    --gs-color-selected-bg: var(--gs-color-magenta-100);
    --gs-color-selected-fg: var(--gs-color-magenta-800);
    --gs-color-link: var(--gs-color-magenta-600);
    --gs-color-link-visited: var(--gs-color-magenta-800);
    --gs-focus-ring-color: var(--gs-color-magenta-600);
  }
  ```
