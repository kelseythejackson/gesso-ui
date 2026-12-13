---
'gesso-ui': minor
---

`<gs-disclosure>` (and so `<gs-accordion>`) now animates opening and closing: the content
fades, and slides its height in browsers that can animate to `auto` (Chromium). New tokens
`--gs-disclosure-motion-duration` (falls back to `--gs-motion-duration-medium`; `0s` turns
it off) and `--gs-disclosure-motion-easing` (falls back to `--gs-motion-easing`). No motion
under `prefers-reduced-motion: reduce` or in forced colors. Events, focus, and find-in-page are
unchanged; `gs-open` / `gs-close` fire as the animation starts.
