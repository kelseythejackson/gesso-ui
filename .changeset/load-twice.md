---
'gesso-ui': patch
---

Loading Gesso twice on one page (the CDN files and a bundled copy, say) no longer throws. The first copy
defines the elements; the second logs one warning and defines nothing.
