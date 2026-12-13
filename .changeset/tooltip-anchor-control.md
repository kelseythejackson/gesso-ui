---
'gesso-ui': patch
---

Fix `<gs-tooltip>` pointing at empty space when its trigger's element is wider than the
control inside it, for example a `<gs-menu-button>` or `<gs-button>` stretched across a
flex column, or a field with its label above it. The tooltip now centers on the control it
describes (the inner button, field, or range); a trigger with two controls, such as
`<gs-multi-thumb-slider>`, still centers on the whole element.
