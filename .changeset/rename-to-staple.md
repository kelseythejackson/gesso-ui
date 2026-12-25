---
'staple-ui': minor
---

**Breaking:** Renamed the library from Gesso to Staple. The package is now `staple-ui`, and every
`gs` prefix is now `sta`. Behavior, attributes, parts, and default values are unchanged.

- Package: replace `gesso-ui` with `staple-ui` in `package.json` and in every import
  (`staple-ui/button`, `staple-ui/tokens.css`, `staple-ui/utilities/layout.css`). The CDN bundle is
  `dist/cdn/staple.js`.
- Elements and events: `gs-*` is now `sta-*`. Classes, types, and constants: `Gs*` is now `Sta*`,
  and `GS_*` is now `STA_*`.
- CSS: `--gs-*` custom properties are now `--sta-*`, and `gs-*` utility classes are now `sta-*`.
- Attributes on your own markup: `data-gs-theme` is now `data-sta-theme`, and `data-gs-link-hint` is
  now `data-sta-link-hint`.
