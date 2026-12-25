import { css } from 'lit';

/**
 * Styles for `<sta-color-picker>` (color-picker.spec.md, Tokens, amendments V1 and P1;
 * color-picker.visual.md). Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4). The field reads Input's tokens (`--sta-input-*`), so
 * a page that themes Input themes this field; the panel reads Popover's. System colors appear only
 * in the forced-colors block. Logical properties only.
 *
 * Drawn from the color, not from tokens (spec, Tokens): the area (white to the pure hue across,
 * transparent to black down), the hue ramp, the opacity track (the color from transparent to
 * opaque), and every swatch. The component passes the colors in private properties on the parts:
 * `base`: `--_sta-cp-color` (the current color), `--_sta-cp-solid` and `--_sta-cp-clear` (it opaque
 * and fully transparent), `--_sta-cp-hue` (its pure hue), `--_sta-cp-s` and `--_sta-cp-v` (the area
 * thumb's place); and `--_sta-cp-swatch` on each swatch. Translucent colors sit over a checkerboard.
 *
 * Thumbs: a ring around the color (an inner ring and a dark outer edge, assumption 8), drawn with
 * a border and a radial gradient, not shadows, so forced colors keep them.
 *
 * Focus: the field's box draws the ring while the field has focus (Input); the area draws it on
 * its thumb (its ranges are invisible, as Comparison); hue and opacity draw it around the slider
 * (Slider); swatches around the swatch, outside the checked ring when both apply (assumption 16).
 *
 * Motion: the panel fades (Popover, through `anchoredPopupStyles`) and the field's edge eases,
 * both over `--sta-motion-duration-short` (0s under reduced motion). Thumbs follow at once.
 */
const tokens = css`
  :host {
    /* The field: Input's tokens (spec, Tokens). */
    --_fg: var(--sta-input-fg, var(--sta-color-text));
    --_bg: var(--sta-input-bg, var(--sta-color-surface));
    --_bg-readonly: var(--sta-input-bg-readonly, var(--sta-color-surface-raised));
    --_bg-disabled: var(--sta-input-bg-disabled, var(--sta-color-disabled-bg));
    --_fg-disabled: var(--sta-input-fg-disabled, var(--sta-color-disabled-fg));
    --_border-width: var(--sta-input-border-width, var(--sta-border-width));
    --_border-color: var(--sta-input-border-color, var(--sta-color-border));
    --_border-color-hover: var(--sta-input-border-color-hover, var(--sta-color-action-bg));
    --_border-color-invalid: var(--sta-input-border-color-invalid, var(--sta-color-danger-border));
    --_radius: var(--sta-input-radius, var(--sta-radius-control));
    --_button-radius: var(--sta-input-radius, var(--sta-radius-button));
    --_padding-inline: var(--sta-input-padding-inline, var(--sta-space-3));
    --_padding-block: var(--sta-input-padding-block, var(--sta-space-1));
    --_control-min-size: var(--sta-input-min-size, var(--sta-size-control-min));
    --_font-size: var(--sta-input-font-size, var(--sta-font-size-md));
    --_label-gap: var(--sta-input-gap, var(--sta-space-2));
    --_button-bg-hover: var(--sta-input-button-bg-hover, var(--sta-color-surface-hover));

    /* The picker's own (spec, Tokens). */
    --_gap: var(--sta-color-picker-gap, var(--sta-space-3));
    --_area-inline: var(--sta-color-picker-area-inline-size, var(--sta-size-color-area));
    --_area-block: var(--sta-color-picker-area-block-size, var(--sta-size-color-area-block));
    --_area-radius: var(--sta-color-picker-area-radius, var(--sta-radius-box));
    --_thumb: var(--sta-color-picker-thumb-size, var(--sta-control-size));
    --_thumb-ring: var(--sta-border-width-strong);
    --_thumb-inner: var(--sta-color-picker-thumb-inner-color, var(--sta-color-gray-0));
    --_thumb-outer: var(--sta-color-picker-thumb-outer-color, var(--sta-color-gray-950));
    /* The swatches' check mark: the thumbs' colors, chosen per swatch (data-mark). */
    --_mark-light: var(--_thumb-inner);
    --_mark-dark: var(--_thumb-outer);
    --_track: var(--sta-color-picker-track-size, var(--sta-space-3));
    --_edge: var(--sta-color-picker-track-border-color, var(--sta-color-border));
    --_checker-light: var(--sta-color-picker-checker-light, var(--sta-color-gray-0));
    --_checker-dark: var(--sta-color-picker-checker-dark, var(--sta-color-gray-200));
    --_checker-size: var(--sta-color-picker-checker-size, var(--sta-space-2));
    --_swatch: var(--sta-color-picker-swatch-size, var(--sta-size-control-sm));
    --_swatch-radius: var(--sta-color-picker-swatch-radius, var(--sta-radius-sm));
    --_swatch-edge: var(--sta-color-picker-swatch-border-color, var(--sta-color-border));
    --_swatch-edge-hover: var(--sta-color-text);
    --_checked: var(--sta-color-picker-swatch-checked-color, var(--sta-color-action-bg));
    --_button: var(--sta-size-control-sm);
    --_icon: var(--sta-control-size);
    --_panel-padding: var(--sta-color-picker-panel-padding, var(--sta-space-4));
    --_ring-color: var(--sta-color-picker-focus-ring-color, var(--sta-focus-ring-color));
    --_ring-width: var(--sta-color-picker-focus-ring-width, var(--sta-focus-ring-width));
    --_ring-offset: var(--sta-color-picker-focus-ring-offset, var(--sta-focus-ring-offset));
    --_sta-field-hint-fg: var(--sta-color-picker-hint-fg, var(--sta-color-text-subtle));
    --_sta-field-error-fg: var(--sta-color-picker-error-fg, var(--sta-color-danger-icon));

    /* Left to right, or right to left (saturation, hue, and opacity mirror; brightness doesn't). */
    --_across: to right;
    /* The checkerboard under translucent colors: one tile is two squares each way. */
    --_checker: repeating-conic-gradient(var(--_checker-dark) 0 25%, var(--_checker-light) 0 50%) 0
      0 / calc(2 * var(--_checker-size)) calc(2 * var(--_checker-size));
  }

  :host(:dir(rtl)) {
    --_across: to left;
  }

  :host(:state(disabled)) {
    --_edge: var(--_fg-disabled);
    --_swatch-edge: var(--_fg-disabled);
    --_thumb-outer: var(--_fg-disabled);
    --_thumb-inner: var(--_bg-disabled);
    --_checked: var(--_fg-disabled);
  }
`;

const layout = css`
  :host {
    display: block;
    /* The picker's natural width is the area's (assumption 3): a shrink-to-fit parent (a flex
       row) gives the host none of its own, and the field has none (CLAUDE.md section 5,
       inline-size containers). Never wider than its container. */
    min-inline-size: min(var(--_area-inline), 100%);
    color: var(--_fg);
  }

  :host([hidden]) {
    display: none;
  }

  /* Two attribute selectors, so a part's own display rule never shows a hidden part. */
  [part][hidden] {
    display: none;
  }

  /*
   * Swatch names, and the label with hide-label. 1px is part of the visually-hidden technique
   * (some screen readers skip a zero-size element), not a theme value, so it has no token.
   */
  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  [part='base'] {
    display: flex;
    flex-direction: column;
    gap: var(--_label-gap);
  }

  [part='label'] {
    align-self: start;
    cursor: default;
    font-weight: var(--sta-font-weight-medium);
  }

  /* Inline: a fieldset, the controls in one column as wide as the area (assumption 7). */
  :host([inline]) [part='base'] {
    box-sizing: border-box;
    inline-size: min(var(--_area-inline), 100%);
    min-inline-size: var(--sta-space-0);
    margin: var(--sta-space-0);
    padding: var(--sta-space-0);
    border: none;
    gap: var(--_gap);
  }

  :host([inline]) [part='label'] {
    padding: var(--sta-space-0);
    margin-block-end: var(--_label-gap);
  }

  /* The panel: Popover's look, the controls in one column (assumption 7). */
  [part='panel'] {
    box-sizing: border-box;
    flex-direction: column;
    gap: var(--_gap);
    inline-size: calc(
      var(--_area-inline) + 2 * var(--_panel-padding) + 2 *
        var(--sta-popover-border-width, var(--sta-border-width))
    );
    max-inline-size: min(
      var(--sta-popover-max-inline-size, var(--sta-popup-max-inline-size)),
      100vw - 2 * var(--sta-space-4)
    );
    /* The space on the panel's side (in a position area, 100%): the controls are taller than the
       popup token's 20rem, so the panel scrolls only where the viewport is short (200% zoom). */
    max-block-size: 100%;
    overflow: auto;
    padding: var(--_panel-padding);
    border-style: solid;
    border-width: var(--sta-popover-border-width, var(--sta-border-width));
    border-color: var(
      --sta-color-picker-panel-border-color,
      var(--sta-popover-border-color, var(--sta-color-border))
    );
    border-radius: var(
      --sta-color-picker-panel-radius,
      var(--sta-popover-radius, var(--sta-radius-popup))
    );
    background-color: var(
      --sta-color-picker-panel-bg,
      var(--sta-popover-bg, var(--sta-color-surface-raised))
    );
    color: var(--_fg);
    box-shadow: var(
      --sta-color-picker-panel-shadow,
      var(--sta-popover-shadow, var(--sta-shadow-raised))
    );
    font: inherit;
    letter-spacing: inherit;
    /* Aligned to the field's box, not the trigger: both are in this shadow root, so the name
       resolves (CLAUDE.md section 5, anchored popups: anchor-name is tree-scoped). */
    position-anchor: --_sta-color-picker-field;
  }

  [part='panel']:popover-open {
    display: flex;
  }

  [part='panel'][data-placement='block-end'] {
    margin-block-start: var(--sta-popover-offset, var(--sta-space-1));
  }

  [part='panel'][data-placement='block-start'] {
    margin-block-end: var(--sta-popover-offset, var(--sta-space-1));
  }
`;

const field = css`
  [part='field-box'] {
    display: flex;
    align-items: center;
    gap: var(--sta-space-1);
    box-sizing: border-box;
    min-block-size: var(--_control-min-size);
    padding-block: var(--_padding-block);
    padding-inline: var(--_padding-inline) var(--sta-space-1);
    anchor-name: --_sta-color-picker-field;
    cursor: text;
  }

  /* The box: the popup's field-box, or the inline field itself (it has no trigger beside it). */
  [part='field-box'],
  :host([inline]) [part='field'] {
    border: var(--_border-width) solid var(--_border-color);
    border-radius: var(--_radius);
    background-color: var(--_bg);
    transition-property: border-color;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  [part='field'] {
    flex: 1;
    box-sizing: border-box;
    /* No intrinsic width (Firefox gives a text input one), so the picker never overflows a
       narrow container; it grows into the box. */
    inline-size: var(--sta-space-0);
    min-inline-size: var(--sta-space-0);
    margin: var(--sta-space-0);
    padding: var(--sta-space-0);
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    /* Never below 16px: Safari on iOS zooms in on smaller text (CLAUDE.md section 4). */
    font-size: max(var(--sta-scale-font-16), var(--_font-size));
    letter-spacing: inherit;
    appearance: none;
  }

  /* Color values are code, written left to right; the text lines up with the page (6.4). */
  :host(:dir(rtl)) [part='field'] {
    text-align: end;
  }

  :host([inline]) [part='field'] {
    flex: none;
    inline-size: 100%;
    min-block-size: var(--_control-min-size);
    padding-block: var(--_padding-block);
    padding-inline: var(--_padding-inline);
  }

  /* The box draws the ring instead, so the field's own outline isn't needed (CLAUDE.md 3.5). */
  [part='field']:focus {
    outline: none;
  }

  [part='field-box']:has([part='field']:focus),
  :host([inline]) [part='field']:focus {
    outline: var(--_ring-width) solid var(--_ring-color);
    outline-offset: var(--_ring-offset);
  }

  @media (hover: hover) {
    :host(:not(:state(disabled)):not([readonly])) [part='field-box']:hover,
    :host([inline]:not(:state(disabled)):not([readonly])) [part='field']:hover {
      border-color: var(--_border-color-hover);
    }
  }

  :host(:state(user-invalid)) [part='field-box'],
  :host([inline]:state(user-invalid)) [part='field'] {
    border-color: var(--_border-color-invalid);
  }

  :host([readonly]) [part='field-box'],
  :host([inline][readonly]) [part='field'] {
    background-color: var(--_bg-readonly);
    cursor: default;
  }

  :host(:state(disabled)) [part='field-box'],
  :host([inline]:state(disabled)) [part='field'] {
    border-color: var(--_fg-disabled);
    background-color: var(--_bg-disabled);
    cursor: default;
  }

  :host(:state(disabled)) [part='field'],
  :host(:state(disabled)) [part='label'],
  :host(:state(disabled)) [part='hint'] {
    color: var(--_fg-disabled);
  }

  /* The trigger: inside the field's box at its inline end (assumption 6). */
  [part='trigger'],
  [part='eyedropper'] {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    inline-size: var(--_button);
    block-size: var(--_button);
    margin: var(--sta-space-0);
    padding: var(--sta-space-0);
    border: none;
    border-radius: var(--_button-radius);
    background: none;
    color: var(--_fg);
    font: inherit;
    cursor: pointer;
  }

  [part='trigger']:focus-visible,
  [part='eyedropper']:focus-visible {
    outline: var(--_ring-width) solid var(--_ring-color);
    outline-offset: var(--sta-space-0);
  }

  [part='trigger']:focus:not(:focus-visible),
  [part='eyedropper']:focus:not(:focus-visible) {
    outline: none;
  }

  :host([open]) [part='trigger'] {
    background-color: var(--_button-bg-hover);
  }

  @media (hover: hover) {
    [part='trigger']:not(:disabled):hover,
    [part='eyedropper']:not(:disabled):hover {
      background-color: var(--_button-bg-hover);
    }
  }

  [part='trigger']:disabled,
  [part='eyedropper']:disabled {
    color: var(--_fg-disabled);
    cursor: default;
  }

  [part='trigger-swatch'] {
    display: block;
    box-sizing: border-box;
    inline-size: var(--sta-size-control-xs);
    block-size: var(--sta-size-control-xs);
    border: var(--sta-border-width) solid var(--_edge);
    border-radius: var(--_swatch-radius);
    background: linear-gradient(var(--_sta-cp-color), var(--_sta-cp-color)), var(--_checker);
  }

  [part='eyedropper'] {
    align-self: start;
  }

  /* Into the box's block padding, as Input's buttons, so the field stays 40px tall. */
  [part='trigger'] {
    margin-block: calc(-1 * var(--sta-space-1));
  }

  [part='eyedropper'] svg {
    display: block;
    inline-size: var(--_icon);
    block-size: var(--_icon);
  }
`;

const controls = css`
  /* The area: white to the hue across, transparent to black down (spec, Tokens). */
  [part='area'] {
    position: relative;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: var(--_area-block);
    flex: none;
    border: var(--sta-border-width) solid var(--_edge);
    border-radius: var(--_area-radius);
    background:
      linear-gradient(to top, rgb(0 0 0), rgb(0 0 0 / 0)),
      linear-gradient(var(--_across), rgb(255 255 255), var(--_sta-cp-hue));
    cursor: crosshair;
    /* The component handles the pointer for both axes at once (Stage 5), so its two ranges
       take none, and a drag on a touch screen doesn't scroll the page. */
    touch-action: none;
  }

  /* Each range covers half the square, saturation the block-start half and brightness the
     block-end half, so touch screen readers find both (Flagged risks, touch screen readers). */
  [part='area'] input {
    position: absolute;
    inset-inline: var(--sta-space-0);
    inline-size: 100%;
    block-size: 50%;
    margin: var(--sta-space-0);
    opacity: 0;
    appearance: none;
    pointer-events: none;
  }

  [part='saturation'] {
    inset-block-start: var(--sta-space-0);
  }

  [part='brightness'] {
    inset-block-end: var(--sta-space-0);
  }

  [part='area-thumb'] {
    position: absolute;
    box-sizing: border-box;
    inline-size: var(--_thumb);
    block-size: var(--_thumb);
    inset-inline-start: calc(var(--_sta-cp-s) * 100%);
    inset-block-start: calc((1 - var(--_sta-cp-v)) * 100%);
    margin-inline-start: calc(var(--_thumb) / -2);
    margin-block-start: calc(var(--_thumb) / -2);
    border: var(--sta-border-width) solid var(--_thumb-outer);
    border-radius: var(--sta-radius-full);
    background: radial-gradient(
      closest-side,
      var(--_sta-cp-solid) calc(100% - var(--_thumb-ring)),
      var(--_thumb-inner) 0
    );
    pointer-events: none;
  }

  [part='area']:has(input:focus-visible) [part='area-thumb'] {
    outline: var(--_ring-width) solid var(--_ring-color);
    outline-offset: var(--_ring-offset);
  }

  /* Hue and opacity: native ranges drawn by the picker (Slider's technique). */
  [part='hue'],
  [part='alpha'] {
    display: block;
    flex: none;
    box-sizing: border-box;
    inline-size: 100%;
    /* At least 24px tall: a 24 × 24 target around the thumb (WCAG 2.5.8). */
    block-size: var(--sta-target-size-min);
    margin: var(--sta-space-0);
    padding: var(--sta-space-0);
    background: none;
    border-radius: var(--sta-radius-full);
    cursor: pointer;
    appearance: none;
    -webkit-appearance: none;
  }

  /* The ramp's stops run between the thumb's centers at each end, so the thumb sits on its hue. */
  [part='hue'] {
    --_t: calc(var(--_thumb) / 2);
    --_s: calc((100% - var(--_thumb)) / 6);
    --_fill: linear-gradient(
      var(--_across),
      rgb(255 0 0) var(--_t),
      rgb(255 255 0) calc(var(--_t) + var(--_s)),
      rgb(0 255 0) calc(var(--_t) + 2 * var(--_s)),
      rgb(0 255 255) calc(var(--_t) + 3 * var(--_s)),
      rgb(0 0 255) calc(var(--_t) + 4 * var(--_s)),
      rgb(255 0 255) calc(var(--_t) + 5 * var(--_s)),
      rgb(255 0 0) calc(100% - var(--_t))
    );
  }

  [part='alpha'] {
    --_fill:
      linear-gradient(
        var(--_across),
        var(--_sta-cp-clear) calc(var(--_thumb) / 2),
        var(--_sta-cp-solid) calc(100% - var(--_thumb) / 2)
      ),
      var(--_checker);
  }

  [part='hue']::-webkit-slider-runnable-track,
  [part='alpha']::-webkit-slider-runnable-track {
    box-sizing: border-box;
    block-size: var(--_track);
    border: var(--sta-border-width) solid var(--_edge);
    border-radius: var(--sta-radius-full);
    background: var(--_fill);
  }

  [part='hue']::-moz-range-track,
  [part='alpha']::-moz-range-track {
    box-sizing: border-box;
    block-size: var(--_track);
    border: var(--sta-border-width) solid var(--_edge);
    border-radius: var(--sta-radius-full);
    background: var(--_fill);
  }

  /* Thumbs: the ring around the color (assumption 8), centered on the track. */
  [part='hue']::-webkit-slider-thumb,
  [part='alpha']::-webkit-slider-thumb {
    box-sizing: border-box;
    inline-size: var(--_thumb);
    block-size: var(--_thumb);
    margin-block-start: calc((var(--_track) - var(--_thumb)) / 2 - var(--sta-border-width));
    border: var(--sta-border-width) solid var(--_thumb-outer);
    border-radius: var(--sta-radius-full);
    background: radial-gradient(
      closest-side,
      var(--_thumb-fill) calc(100% - var(--_thumb-ring)),
      var(--_thumb-inner) 0
    );
    -webkit-appearance: none;
    appearance: none;
  }

  [part='hue']::-moz-range-thumb,
  [part='alpha']::-moz-range-thumb {
    box-sizing: border-box;
    inline-size: var(--_thumb);
    block-size: var(--_thumb);
    border: var(--sta-border-width) solid var(--_thumb-outer);
    border-radius: var(--sta-radius-full);
    background: radial-gradient(
      closest-side,
      var(--_thumb-fill) calc(100% - var(--_thumb-ring)),
      var(--_thumb-inner) 0
    );
  }

  [part='hue'] {
    --_thumb-fill: var(--_sta-cp-hue);
  }

  [part='alpha'] {
    --_thumb-fill: var(--_sta-cp-color);
  }

  [part='hue']:focus-visible,
  [part='alpha']:focus-visible {
    outline: var(--_ring-width) solid var(--_ring-color);
    outline-offset: var(--_ring-offset);
  }

  [part='hue']:focus:not(:focus-visible),
  [part='alpha']:focus:not(:focus-visible) {
    outline: none;
  }

  /* Swatches: 32px squares in rows (assumption 10), the native radios over them. */
  [part='swatches'] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sta-space-2);
    min-inline-size: var(--sta-space-0);
    margin: var(--sta-space-0);
    /* Room for the checked and focus rings, which sit outside the swatches. */
    padding: var(--sta-space-0);
    border: none;
  }

  [part='swatch'] {
    position: relative;
    display: block;
    box-sizing: border-box;
    inline-size: var(--_swatch);
    block-size: var(--_swatch);
    border: var(--sta-border-width) solid var(--_swatch-edge);
    border-radius: var(--_swatch-radius);
    background: linear-gradient(var(--_sta-cp-swatch), var(--_sta-cp-swatch)), var(--_checker);
    cursor: pointer;
  }

  [part='swatch'] input {
    position: absolute;
    inset: var(--sta-space-0);
    inline-size: 100%;
    block-size: 100%;
    margin: var(--sta-space-0);
    opacity: 0;
    appearance: none;
    cursor: inherit;
  }

  /* The check mark: the state isn't shown by the ring's color alone (assumption 9). */
  [part='swatch'] svg {
    position: absolute;
    inset: var(--sta-space-0);
    display: none;
    inline-size: var(--_icon);
    block-size: var(--_icon);
    margin: auto;
    color: var(--_mark-light);
    pointer-events: none;
  }

  [part='swatch'][data-mark='dark'] svg {
    color: var(--_mark-dark);
  }

  [part='swatch']:has(input:checked) svg {
    display: block;
  }

  /* The checked ring: 2px, 2px outside the swatch's edge. */
  [part='swatch']:has(input:checked)::before {
    content: '';
    position: absolute;
    inset: calc(
      -1 * (var(--sta-border-width) + var(--_ring-offset) + var(--sta-border-width-strong))
    );
    border: var(--sta-border-width-strong) solid var(--_checked);
    border-radius: calc(var(--_swatch-radius) + var(--sta-space-1));
    pointer-events: none;
  }

  [part='swatch']:has(input:focus-visible) {
    outline: var(--_ring-width) solid var(--_ring-color);
    outline-offset: var(--_ring-offset);
  }

  /* Focus on the checked swatch: outside the checked ring, so the move is still seen. */
  [part='swatch']:has(input:focus-visible:checked) {
    outline-offset: calc(2 * var(--_ring-offset) + var(--sta-border-width-strong));
  }

  @media (hover: hover) {
    :host(:not([readonly])) [part='swatch']:has(input:not(:disabled)):hover {
      border-color: var(--_swatch-edge-hover);
    }
  }

  [part='swatch']:has(input:disabled) {
    border-color: var(--_fg-disabled);
    cursor: default;
  }

  /* Read-only and disabled: no pointer cues on the drawn controls (assumptions 12, 13). */
  :host([readonly]) [part='area'],
  :host([readonly]) [part='swatch'] {
    cursor: default;
  }

  :host(:state(disabled)) [part='area'] {
    background: var(--_bg-disabled);
    cursor: default;
  }

  :host(:state(disabled)) [part='area-thumb'] {
    background: var(--_fg-disabled);
  }

  :host(:state(disabled)) [part='hue'],
  :host(:state(disabled)) [part='alpha'] {
    --_fill: var(--_bg-disabled);
    --_thumb-fill: var(--_fg-disabled);
    cursor: default;
  }
`;

const forcedColors = css`
  @media (forced-colors: active) {
    :host {
      --_fg: FieldText;
      --_bg: Field;
      --_bg-readonly: Field;
      --_bg-disabled: Field;
      --_fg-disabled: GrayText;
      --_border-color: ButtonText;
      --_border-color-hover: Highlight;
      --_border-color-invalid: CanvasText;
      --_button-bg-hover: Field;
      --_edge: CanvasText;
      --_swatch-edge: CanvasText;
      --_swatch-edge-hover: Highlight;
      --_thumb-inner: Canvas;
      --_thumb-outer: CanvasText;
      /* The swatches keep their own colors, so the mark keeps the light or dark color chosen
         for each one, not the theme's (a dark theme's CanvasText is white). */
      --_mark-light: var(--sta-color-picker-thumb-inner-color, var(--sta-color-gray-0));
      --_mark-dark: var(--sta-color-picker-thumb-outer-color, var(--sta-color-gray-950));
      --_checked: Highlight;
      --_ring-color: Highlight;
      --sta-color-picker-hint-fg: CanvasText;
      --sta-color-picker-error-fg: CanvasText;
    }

    :host(:state(disabled)) {
      --_edge: GrayText;
      --_swatch-edge: GrayText;
      --_thumb-outer: GrayText;
    }

    /* The colors are the content: kept, with system-colored edges and rings (6.4). */
    [part='area'],
    [part='area-thumb'],
    [part='hue'],
    [part='alpha'],
    [part='trigger-swatch'],
    [part='swatch'] {
      forced-color-adjust: none;
    }

    [part='panel'] {
      --sta-color-picker-panel-bg: Canvas;
      --sta-color-picker-panel-border-color: CanvasText;
      color: CanvasText;
      /* Set directly, not through a token (CLAUDE.md section 5, Forced colors). */
      box-shadow: none;
    }
  }
`;

export const styles = [tokens, layout, field, controls, forcedColors];
