---
'gesso-ui': minor
---

`<gs-link>` uses a hint you write yourself: a last child of the `<a>` marked `data-gs-link-hint`
replaces the hint Link would add, and Link leaves it as written. On server-rendered pages this
keeps the markup the same before and after Link starts, so React hydrates it instead of replacing
it. The new `gs-link-hint` utility class gives your hint Link's look, with a `<gs-icon>` inside.
