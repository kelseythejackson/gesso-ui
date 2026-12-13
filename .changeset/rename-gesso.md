---
'gesso-ui': minor
---

Renamed the library from Minnow to Gesso, and made the Paint Pot palette the default theme.

- Package: `minnow` is now `gesso-ui` (`import 'gesso-ui'`, `gesso-ui/button`, `gesso-ui/utilities/layout.css`,
  `dist/cdn/gesso.js`).
- Elements: `minnow-*` is now `gs-*` (`<gs-button>`, `<gs-option>`), and classes `Minnow*` are
  now `Gs*` (`GsButton`).
- Events: `minnow-*` is now `gs-*` (`gs-open`, `gs-before-close`, `gs-select`).
- CSS custom properties: `--minnow-*` is now `--gs-*`; the theme attribute `data-minnow-theme` is
  now `data-gs-theme`.
- Utility classes: `mn-*` is now `gs-*` (`gs-stack`, `gs-visually-hidden`).
- Default colors: warm paper surfaces, ink-violet neutrals, and a magenta accent
  (`--gs-color-action-bg` is `#b0266f`) replace the green "Loft" palette. Every semantic token
  keeps its name; success colors stay green. New global tokens: `--gs-color-gray-25` (the page
  surface) and the `--gs-color-magenta-*` scale.
