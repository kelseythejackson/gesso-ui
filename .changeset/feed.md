---
'gesso-ui': minor
---

Add `<gs-feed>`, following the WAI-ARIA APG Feed pattern. Each `<gs-card>` child becomes
an article with its position (`aria-posinset`, `aria-setsize` from `total`, the loaded count once
`complete`, or unknown), named by its heading and described by its body. Page Down and Page Up
move between articles; Control + End and Control + Home leave the feed. A `gs-load` event asks
for more when focus, Page Down, or the reader's scrolling nears the end (`load-threshold`); the
`updateArticles(change)` method sets `aria-busy` while articles arrive and always clears it. Named
with `labelledby` or `label`. Focus moves to a neighboring article when the focused one is removed.
Card gains a package-internal hook the feed uses and a visible focus ring for article focus, themed
with `--gs-card-focus-ring-color`, `-width`, and `-offset`. Adds the `gesso-ui/feed` export.
