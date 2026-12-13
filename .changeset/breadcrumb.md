---
'gesso-ui': minor
---

Add `<gs-breadcrumb>` and `<gs-breadcrumb-item>`, following the WAI-ARIA APG Breadcrumb
pattern with native elements: a `<nav>` landmark named "Breadcrumb" (`label` to translate it)
around an ordered list, one list item per `<gs-breadcrumb-item>`. Each item renders a link to
its `href`, or text without one; the item marked `current`, or else the last item, gets
`aria-current="page"`. Separators are drawn chevrons, never read, and mirror in right-to-left
text. Themed with `--gs-breadcrumb-*` tokens. Adds the `gesso-ui/breadcrumb` export.

Fix `<gs-tabs>` and `<gs-accordion>` inserted as markup in one go: right after the
insertion, Tabs' `selectedIndex` was -1, and Accordion hadn't applied `exclusive` or
`heading-level` to its items.
