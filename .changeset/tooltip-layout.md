---
'gesso-ui': patch
---

`<gs-tooltip>` no longer moves the elements next to it when it opens: in a flex or grid
container with a gap, the open tooltip took a place in the row and shifted its neighbors by the
gap. It is now out of the page's flow.
