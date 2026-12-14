---
'gesso-ui': minor
---

Add `variant="segmented"` to `<gs-radio-group>`: the radios are drawn as joined buttons, in a row
(`orientation="horizontal"`) or a column, with the checked one filled. It is the same radio
group: the same names and states for screen readers, keys, focus, and form value. A row that
doesn't fit its space becomes a column, shown by the new `:state(stacked)`. Themed with the new
`--gs-radio-group-segment-bg`, `-segment-fg`, `-segment-bg-hover`, `-segment-radius`, and
`-segment-padding-inline` tokens, and the group's existing checked, edge, read-only, disabled, and
focus-ring tokens. The default look is unchanged. Exports `RADIO_GROUP_VARIANTS` and the
`GsRadioGroupVariant` type.
