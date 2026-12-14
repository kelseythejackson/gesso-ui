---
'gesso-ui': minor
---

Overlays fade and scale as they appear and go: `<gs-tooltip>`, `<gs-popover>`, the lists of
`<gs-select>` and `<gs-combobox>`, the menus of `<gs-menu-button>` and `<gs-menubar>`, and
`<gs-dialog>`, `<gs-alert-dialog>`, and `<gs-command-palette>` (the backdrop fades too). The
closing fade runs where the browser can transition `overlay` and `display` (Chromium); elsewhere
the overlay goes at once. Nothing waits for the motion, so focus and events are unchanged, and
there is none under `prefers-reduced-motion: reduce`. New tokens: `--gs-motion-overlay-scale`
(semantic, `0.96`), and `--gs-tooltip-motion-duration`, `--gs-select-motion-duration`,
`--gs-combobox-motion-duration`, `--gs-menu-motion-duration`, and
`--gs-dialog-motion-duration`. `<gs-drawer>` keeps its slide.
