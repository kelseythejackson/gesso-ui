import { css } from 'lit';

/**
 * Styles for gs-radio-group. Every value is a component token falling back to the matching
 * Checkbox token, then Checkbox's semantic fallback (decision J), so a Checkbox theme covers
 * radios too; the hint and error colors fall back as Input's do. Each is read once into a private
 * `--_*` property on `:host`. Logical properties only.
 *
 * Layout: the shadow fieldset is reset (no border, margin, or padding); the legend (the label),
 * the hint, the radios, and the error stack in a column. The radios are a column, or a wrapping
 * row with `orientation="horizontal"`, spaced by `--_row-gap`. Each radio row (`part="radio"`, the
 * `<label>`) is a grid: the control in the first column, the label beside it, and the radio's hint
 * under the label. The row is at least 24px tall (WCAG 2.5.8) and is the pointer target.
 *
 * Look: the native input is the circle (`appearance: none`, `--gs-radius-full`); the dot
 * (`part="indicator"`) sits over it and shows when the input is `:checked`. Checked: the circle
 * fills with `--_bg-checked` and the dot takes `--_indicator` (as Checkbox's box and mark).
 *
 * Focus: a ring around the whole row, the radio and its label (APG's example; CLAUDE.md 3.5).
 *
 * Disabled: a disabled radio (or the whole group) takes the disabled colors; the group's label and
 * hint too when the group is disabled. User-invalid shows only the error message (the circles
 * keep their colors).
 *
 * Forced colors: circles Canvas with a ButtonText edge, the checked dot CanvasText (state shown by
 * the dot, not the fill), disabled GrayText, the focus ring Highlight. The dot opts out of the
 * adjustment, which would otherwise paint its background Canvas.
 *
 * Motion: the circle's fill and edge ease over `--gs-motion-duration-short` (0s under
 * prefers-reduced-motion, src/tokens/tokens.css).
 *
 * Segmented (`variant="segmented"`, radio-group.spec.md amendment V1; radio-group.visual.md):
 * each radio row is a segment, joined to its neighbors (they overlap by one edge). The native
 * input covers its segment, transparent, so it stays the focus and touch target; the dot isn't
 * drawn. A row (`orientation="horizontal"`) becomes a column while `:state(stacked)` is set, which
 * the group sets when the joined row doesn't fit (V6). The checked segment takes the checked fill
 * and the indicator color for its text (V4); the focus ring is outside, its offset filled by a
 * surface halo, the segment raised above its neighbors (V3). States read the same private
 * properties as the circle, so a Checkbox or radio group theme recolors both looks (V8).
 */
export const styles = css`
  :host {
    display: block;
    --_size: var(--gs-radio-group-control-size, var(--gs-checkbox-size, var(--gs-size-check)));
    --_dot: var(--gs-radio-group-indicator-size, calc(var(--_size) / 2));
    --_border-width: var(
      --gs-radio-group-border-width,
      var(--gs-checkbox-border-width, var(--gs-border-width))
    );
    --_border: var(
      --gs-radio-group-border-color,
      var(--gs-checkbox-border-color, var(--gs-color-border))
    );
    --_border-hover: var(
      --gs-radio-group-border-color-hover,
      var(--gs-checkbox-border-color-hover, var(--gs-color-action-bg))
    );
    --_bg: var(--gs-radio-group-bg, var(--gs-checkbox-bg, var(--gs-color-surface)));
    --_bg-checked: var(
      --gs-radio-group-bg-checked,
      var(--gs-checkbox-bg-checked, var(--gs-color-action-bg))
    );
    --_bg-checked-hover: var(
      --gs-radio-group-bg-checked-hover,
      var(--gs-checkbox-bg-checked-hover, var(--gs-color-action-bg-hover))
    );
    --_indicator: var(
      --gs-radio-group-indicator-color,
      var(--gs-checkbox-indicator-color, var(--gs-color-action-fg))
    );
    --_fg: var(--gs-radio-group-fg, var(--gs-checkbox-fg, var(--gs-color-text)));
    --_bg-readonly: var(
      --gs-radio-group-bg-readonly,
      var(--gs-checkbox-bg-readonly, var(--gs-color-surface-raised))
    );
    --_bg-checked-readonly: var(
      --gs-radio-group-bg-checked-readonly,
      var(--gs-checkbox-bg-checked-readonly, var(--gs-color-text-subtle))
    );
    --_indicator-readonly: var(
      --gs-radio-group-indicator-color,
      var(--gs-checkbox-indicator-color, var(--gs-color-surface))
    );
    --_border-disabled: var(
      --gs-radio-group-border-color-disabled,
      var(--gs-checkbox-border-color-disabled, var(--gs-color-disabled-fg))
    );
    --_bg-disabled: var(
      --gs-radio-group-bg-disabled,
      var(--gs-checkbox-bg-disabled, var(--gs-color-disabled-bg))
    );
    --_fg-disabled: var(
      --gs-radio-group-fg-disabled,
      var(--gs-checkbox-fg-disabled, var(--gs-color-disabled-fg))
    );
    --_gap: var(--gs-radio-group-gap, var(--gs-checkbox-gap, var(--gs-space-2)));
    --_row-gap: var(--gs-radio-group-row-gap, var(--gs-space-2));
    --_min-size: var(
      --gs-radio-group-min-size,
      var(--gs-checkbox-min-size, var(--gs-target-size-min))
    );
    --_hint-fg: var(--gs-radio-group-hint-fg, var(--gs-color-text-subtle));
    --_error-fg: var(--gs-radio-group-error-fg, var(--gs-color-danger-icon));
    --_ring-color: var(
      --gs-radio-group-focus-ring-color,
      var(--gs-checkbox-focus-ring-color, var(--gs-focus-ring-color))
    );
    --_ring-width: var(
      --gs-radio-group-focus-ring-width,
      var(--gs-checkbox-focus-ring-width, var(--gs-focus-ring-width))
    );
    --_ring-offset: var(
      --gs-radio-group-focus-ring-offset,
      var(--gs-checkbox-focus-ring-offset, var(--gs-focus-ring-offset))
    );
    --_seg-bg: var(--gs-radio-group-segment-bg, var(--gs-color-surface));
    --_seg-fg: var(--gs-radio-group-segment-fg, var(--gs-color-text));
    --_seg-bg-hover: var(--gs-radio-group-segment-bg-hover, var(--gs-color-surface-raised));
    --_seg-radius: var(--gs-radio-group-segment-radius, var(--gs-radius-button));
    --_seg-padding-inline: var(--gs-radio-group-segment-padding-inline, var(--gs-space-4));
    --_halo: var(--gs-color-surface);
  }

  :host([hidden]) {
    display: none;
  }

  /* Two attribute selectors, so a part's own display rule never shows a hidden part. */
  [part][hidden] {
    display: none;
  }

  [part='base'] {
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
    min-inline-size: 0;
    margin: var(--gs-space-0);
    padding: var(--gs-space-0);
    border: 0;
    color: var(--_fg);
  }

  [part='label'] {
    padding: var(--gs-space-0);
  }

  /*
   * hide-label: the label stays the group's name. 1px is part of the visually-hidden technique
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

  /* A legend holding only the hidden label takes no row. */
  :host([hide-label]) [part='label'] {
    position: absolute;
  }

  [part='hint'],
  [part='radio-hint'] {
    color: var(--_hint-fg);
  }

  [part='radios'] {
    display: flex;
    flex-direction: column;
    align-items: start;
    gap: var(--_row-gap);
  }

  :host([orientation='horizontal']) [part='radios'] {
    flex-direction: row;
    flex-wrap: wrap;
  }

  [part='radio'] {
    display: grid;
    grid-template-columns: var(--_min-size) auto;
    grid-template-areas:
      'control label'
      '. hint';
    align-items: center;
    column-gap: var(--_gap);
    box-sizing: border-box;
    min-block-size: var(--_min-size);
    padding-inline-end: var(--_gap);
    border-radius: var(--gs-radius-box);
    cursor: pointer;
  }

  [part='control'],
  [part='indicator'] {
    grid-area: control;
    justify-self: center;
  }

  [part='control'] {
    appearance: none;
    box-sizing: border-box;
    inline-size: var(--_size);
    block-size: var(--_size);
    margin: var(--gs-space-0);
    border-width: var(--_border-width);
    border-style: solid;
    border-color: var(--_border);
    border-radius: var(--gs-radius-full);
    background-color: var(--_bg);
    cursor: inherit;
    transition-property: background-color, border-color;
    transition-duration: var(--gs-motion-duration-short);
    transition-timing-function: var(--gs-motion-easing);
  }

  /* The dot, over the circle; clicks pass through it to the input. */
  [part='indicator'] {
    display: none;
    inline-size: var(--_dot);
    block-size: var(--_dot);
    border-radius: var(--gs-radius-full);
    background-color: var(--_indicator);
    pointer-events: none;
  }

  [part='control']:checked {
    border-color: var(--_bg-checked);
    background-color: var(--_bg-checked);
  }

  [part='control']:checked + [part='indicator'] {
    display: block;
  }

  [part='radio-label'] {
    grid-area: label;
  }

  [part='radio-hint'] {
    grid-area: hint;
  }

  /* Hover only on devices that hover, so touch doesn't leave a sticky hover color. */
  @media (hover: hover) {
    :host(:not([readonly])) [part='radio']:hover [part='control']:not(:disabled) {
      border-color: var(--_border-hover);
    }

    :host(:not([readonly])) [part='radio']:hover [part='control']:checked:not(:disabled) {
      border-color: var(--_bg-checked-hover);
      background-color: var(--_bg-checked-hover);
    }
  }

  /* Focus: a ring around the radio and its label (APG's example), replacing the UA ring. */
  [part='radio']:has([part='control']:focus-visible) {
    outline-style: solid;
    outline-width: var(--_ring-width);
    outline-color: var(--_ring-color);
    outline-offset: var(--_ring-offset);
  }

  [part='control']:focus {
    outline-style: none;
  }

  /*
   * Read-only (field-parity.spec.md, decisions G and I; visual spec, open item 1): raised
   * circles, and a neutral fill with a surface dot on the checked one. No hover change. A
   * disabled radio, or a disabled group, keeps the disabled look.
   */
  :host([readonly]) [part='radio'] {
    cursor: default;
  }

  :host([readonly]) [part='control']:not(:disabled) {
    background-color: var(--_bg-readonly);
  }

  :host([readonly]) [part='control']:checked:not(:disabled) {
    border-color: var(--_bg-checked-readonly);
    background-color: var(--_bg-checked-readonly);
  }

  :host([readonly]) [part='control']:checked:not(:disabled) + [part='indicator'] {
    background-color: var(--_indicator-readonly);
  }

  /* Disabled: a radio, or every radio when the group is. After the checked rules, so it wins. */
  [part='radio']:has([part='control']:disabled) {
    color: var(--_fg-disabled);
    cursor: not-allowed;
  }

  [part='radio']:has([part='control']:disabled) [part='radio-hint'],
  :host(:state(disabled)) [part='label'],
  :host(:state(disabled)) [part='hint'] {
    color: var(--_fg-disabled);
  }

  [part='control']:disabled {
    border-color: var(--_border-disabled);
    background-color: var(--_bg-disabled);
  }

  [part='control']:disabled + [part='indicator'] {
    background-color: var(--_fg-disabled);
  }

  /* ---- Segmented (amendment V1) ---- */

  :host([variant='segmented']) [part='radios'] {
    flex-wrap: nowrap;
    align-items: stretch;
    gap: var(--gs-space-0);
  }

  /* A column (vertical) is as wide as its widest segment; a stacked row fills the width. */
  :host([variant='segmented']:not([orientation='horizontal'])) [part='radios'] {
    align-self: start;
  }

  :host([variant='segmented'][orientation='horizontal']:state(stacked)) [part='radios'] {
    flex-direction: column;
  }

  :host([variant='segmented']) [part='radio'] {
    position: relative;
    grid-template-columns: auto;
    grid-template-areas:
      'label'
      'hint';
    align-content: center;
    justify-items: start;
    column-gap: var(--gs-space-0);
    min-block-size: var(--gs-size-control-min);
    padding-block: var(--gs-space-2);
    padding-inline: var(--_seg-padding-inline);
    border-width: var(--_border-width);
    border-style: solid;
    border-color: var(--_border);
    border-radius: var(--gs-radius-none);
    background-color: var(--_seg-bg);
    color: var(--_seg-fg);
    line-height: var(--gs-type-label-md-line-height);
    text-align: start;
    transition-property: background-color, border-color, color;
    transition-duration: var(--gs-motion-duration-short);
    transition-timing-function: var(--gs-motion-easing);
  }

  /* The joined row: segments as wide as their content, labels centered on one line. */
  :host([variant='segmented'][orientation='horizontal']:not(:state(stacked))) [part='radio'] {
    flex: none;
    justify-items: center;
    text-align: center;
    white-space: nowrap;
  }

  /* Neighbors share one edge. */
  :host([variant='segmented'][orientation='horizontal']:not(:state(stacked)))
    [part='radio']
    + [part='radio'] {
    margin-inline-start: calc(-1 * var(--_border-width));
  }

  :host([variant='segmented']:not([orientation='horizontal'])) [part='radio'] + [part='radio'],
  :host([variant='segmented'][orientation='horizontal']:state(stacked))
    [part='radio']
    + [part='radio'] {
    margin-block-start: calc(-1 * var(--_border-width));
  }

  /* Outer corners: the row's inline ends, the column's block ends. */
  :host([variant='segmented'][orientation='horizontal']:not(:state(stacked)))
    [part='radio']:first-child {
    border-start-start-radius: var(--_seg-radius);
    border-end-start-radius: var(--_seg-radius);
  }

  :host([variant='segmented'][orientation='horizontal']:not(:state(stacked)))
    [part='radio']:last-child {
    border-start-end-radius: var(--_seg-radius);
    border-end-end-radius: var(--_seg-radius);
  }

  :host([variant='segmented']:not([orientation='horizontal'])) [part='radio']:first-child,
  :host([variant='segmented'][orientation='horizontal']:state(stacked)) [part='radio']:first-child {
    border-start-start-radius: var(--_seg-radius);
    border-start-end-radius: var(--_seg-radius);
  }

  :host([variant='segmented']:not([orientation='horizontal'])) [part='radio']:last-child,
  :host([variant='segmented'][orientation='horizontal']:state(stacked)) [part='radio']:last-child {
    border-end-start-radius: var(--_seg-radius);
    border-end-end-radius: var(--_seg-radius);
  }

  /* The native radio covers its segment, transparent: the focus and touch target. No dot. */
  :host([variant='segmented']) [part='control'] {
    position: absolute;
    inset: 0;
    grid-area: auto;
    /* A form control keeps its own size when absolutely positioned: stretch it explicitly. */
    inline-size: 100%;
    block-size: 100%;
    border: 0;
    opacity: 0;
  }

  :host([variant='segmented']) [part='control'] + [part='indicator'] {
    display: none;
  }

  :host([variant='segmented']) [part='radio-hint'] {
    color: inherit;
  }

  :host([variant='segmented'])
    [part='radio']:not(:has([part='control']:checked))
    [part='radio-hint'] {
    color: var(--_hint-fg);
  }

  /* Checked: the checked fill and edge, the indicator color for the text (V4); above its neighbors. */
  :host([variant='segmented']) [part='radio']:has([part='control']:checked) {
    z-index: 1;
    border-color: var(--_bg-checked);
    background-color: var(--_bg-checked);
    color: var(--_indicator);
  }

  @media (hover: hover) {
    :host([variant='segmented']:not([readonly]))
      [part='radio']:hover:has([part='control']:not(:disabled)) {
      background-color: var(--_seg-bg-hover);
    }

    :host([variant='segmented']:not([readonly]))
      [part='radio']:hover:has([part='control']:checked:not(:disabled)) {
      border-color: var(--_bg-checked-hover);
      background-color: var(--_bg-checked-hover);
    }
  }

  /* Focus: the ring outside, its offset filled by a surface halo, above every neighbor (V3). */
  :host([variant='segmented']) [part='radio']:has([part='control']:focus-visible) {
    z-index: 2;
    box-shadow: 0 0 0 var(--_ring-offset) var(--_halo);
  }

  :host([variant='segmented'][readonly]) [part='radio']:has([part='control']:not(:disabled)) {
    background-color: var(--_bg-readonly);
  }

  :host([variant='segmented'][readonly])
    [part='radio']:has([part='control']:checked:not(:disabled)) {
    border-color: var(--_bg-checked-readonly);
    background-color: var(--_bg-checked-readonly);
    color: var(--_indicator-readonly);
  }

  /* Disabled, after the checked and read-only rules so it wins. */
  :host([variant='segmented']) [part='radio']:has([part='control']:disabled) {
    border-color: var(--_border-disabled);
    background-color: var(--_bg-disabled);
    color: var(--_fg-disabled);
  }

  :host([variant='segmented']) [part='radio']:has([part='control']:disabled) [part='radio-hint'] {
    color: inherit;
  }

  /* A disabled checked segment keeps its state visible: the disabled colors swapped. */
  :host([variant='segmented']) [part='radio']:has([part='control']:checked:disabled) {
    border-color: var(--_fg-disabled);
    background-color: var(--_fg-disabled);
    color: var(--_bg-disabled);
  }

  [part='error'] {
    display: flex;
    align-items: start;
    gap: var(--gs-space-1);
    color: var(--_error-fg);
  }

  /* The icon sits on the first line of the message. */
  [part='error-icon'] {
    display: inline-flex;
    flex: none;
    margin-block-start: calc((1lh - var(--_size)) / 2);
  }

  [part='error-icon'] svg {
    display: block;
    inline-size: var(--_size);
    block-size: var(--_size);
  }

  /* System colors only, as token values (CLAUDE.md section 4). */
  @media (forced-colors: active) {
    :host {
      --_border: ButtonText;
      --_border-hover: Highlight;
      --_bg: Canvas;
      --_bg-checked: Canvas;
      --_bg-checked-hover: Canvas;
      --_indicator: CanvasText;
      --_border-disabled: GrayText;
      --_bg-disabled: Canvas;
      --_fg-disabled: GrayText;
      --_hint-fg: CanvasText;
      --_error-fg: CanvasText;
      --_bg-readonly: Canvas;
      --_bg-checked-readonly: Canvas;
      --_indicator-readonly: CanvasText;
      --_ring-color: Highlight;
    }

    /* The checked rule paints the edge with the checked fill; keep the edge. */
    [part='control']:checked:not(:disabled),
    :host([readonly]) [part='control']:checked:not(:disabled) {
      border-color: var(--_border);
    }

    [part='indicator'] {
      forced-color-adjust: none;
    }

    /*
     * Segmented (V11): the segment opts out, so every color it draws is a system color here. The
     * checked segment is Highlight; a disabled checked one GrayText with a Canvas label; no halo.
     */
    :host([variant='segmented']) {
      --_seg-bg: Canvas;
      --_seg-fg: CanvasText;
      --_seg-bg-hover: Canvas;
      --_bg-readonly: Canvas;
      --_bg-checked: Highlight;
      --_bg-checked-hover: Highlight;
      --_bg-checked-readonly: Highlight;
      --_indicator: HighlightText;
      --_indicator-readonly: HighlightText;
      --_bg-disabled: Canvas;
    }

    :host([variant='segmented']) [part='radio'] {
      forced-color-adjust: none;
    }

    :host([variant='segmented']) [part='radio']:has([part='control']:focus-visible) {
      box-shadow: none;
    }
  }
`;
