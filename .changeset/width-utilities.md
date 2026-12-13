---
'gesso-ui': minor
---

Add width utilities to `gesso-ui/utilities/layout.css`: `gs-width--{xs,sm,md,lg,xl}` (a width that
never overflows its container), `gs-width--full`, `gs-max-width--{xs,sm,md,lg,xl}`, and
`gs-max-width--measure` (the prose line length). The sizes come from new
`--gs-width-{xs,sm,md,lg,xl}` tokens (16, 20, 24, 32, 36rem), so a theme can change them.
