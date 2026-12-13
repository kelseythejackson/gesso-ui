---
'gesso-ui': minor
---

Add utility classes: plain CSS exported as `gesso-ui/utilities/layout.css` (stack, cluster, split,
flank, frame, grid, flex and wrapping, gaps, alignment, justify) and `gesso-ui/utilities/style.css`
(text and background colors, borders, native resets, prose, `gs-defined` and `gs-loading` for
FOUC and FOUCE, rounding, text, visually hidden). Classes are `gs-<utility>[--<modifier>][@<bp>]`,
take every value from tokens, and stay at one class of specificity; responsive variants use em
breakpoints (`sm` 40em, `md` 48em, `lg` 64em, `xl` 80em). Adds type tokens
(`--gs-font-size-*`, `--gs-line-height-*`, `--gs-letter-spacing-*`,
`--gs-measure`, `--gs-font-family-code`), link colors (`--gs-color-link`,
`--gs-color-link-visited`), and `--gs-size-grid-min`.
