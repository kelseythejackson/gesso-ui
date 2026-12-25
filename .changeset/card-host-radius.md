---
'staple-ui': patch
---

`<sta-card>` itself now has the card's corners (`--sta-card-radius`), so a CSS border, outline, or
shadow set on it follows them instead of drawing a square around the card. To recolor the card's own
edge, use `--sta-card-border-color` and `--sta-card-border-width`.
