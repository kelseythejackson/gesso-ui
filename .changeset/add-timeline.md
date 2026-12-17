---
'gesso-ui': minor
---

Add `<gs-timeline>` and `<gs-timeline-item>`: dated events in order, read as an ordered list
("list, 4 items"). Each item has a marker on a line, an optional status word read before its
content (`status`, or the `status` slot; `hide-status` keeps it for screen readers only), a tone
(`variant`: `info`, `success`, `warning`, `danger`), content across the line (the `opposite` slot,
usually a `<time>`), and an icon in its marker (the `marker` slot, never read). The timeline runs
vertically with the line at the start, at the end, or down the middle with items on alternating
sides (`layout`), or horizontally (`orientation`), and becomes one column below 30rem. A
horizontal timeline that scrolls and holds nothing focusable is a Tab stop named by `label`, so it
can be scrolled from the keyboard in every browser. Adds the `gesso-ui/timeline` export and the
`--gs-size-timeline` and `--gs-scale-size-192` tokens.
