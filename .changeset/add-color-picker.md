---
'gesso-ui': minor
---

Add `<gs-color-picker>`: chooses a color, with or without transparency (`alpha`), by dragging
across a saturation and brightness square, with hue and opacity sliders, by typing in a text
field that always shows the value, from swatches (`<gs-option>` children), or with an eyedropper
where the browser has one (`eyedropper`). The controls open in a panel from a button in the field,
or sit in place with `inline`. The value is written and submitted in `format` (`hex`, `rgb`,
`hsl`, or `oklch`) and is never empty; typed text that isn't a color is invalid. Every part is a
native control in the shadow root, named from `label`; the square is one Tab stop whose arrows
move both axes. It takes part in forms (reset, restore, `error`, `readonly`), follows the open
contract for its panel, and has the locale terms `chooseColor`, `colorSaturation`,
`colorBrightness`, `colorHue`, `colorOpacity`, `colorSwatches`, `pickFromScreen`, and
`colorInvalid`. Adds the `gesso-ui/color-picker` export.
