import { css } from 'lit';

/**
 * Styles for sta-checkbox. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values
 * inside the forced-colors block. Logical properties only.
 *
 * State styling uses custom states set through `ElementInternals` (`:state(checked)`,
 * `:state(indeterminate)`, `:state(disabled)`); `disabled` also covers `<fieldset disabled>`.
 *
 * The native input is the box (`appearance: none`); the checkmark or dash is an SVG layered
 * over it in the same grid area, drawn with `currentColor` so forced colors keep it visible.
 *
 * Motion: the box's fill and border ease over `--sta-motion-duration-short`, and the
 * checkmark draws in over `--sta-motion-duration-medium` (a stroke-dashoffset transition
 * started from `@starting-style`, since the mark goes from display: none; only while hovered
 * or focused, so nothing animates on page load). The motion tokens
 * are 0s under prefers-reduced-motion (src/tokens/tokens.css), so the mark simply appears.
 */
export const styles = css`
  :host {
    display: inline-block;
    --_sta-field-hint-fg: var(--sta-checkbox-hint-fg, var(--sta-color-text-subtle));
    --_sta-field-error-fg: var(--sta-checkbox-error-fg, var(--sta-color-danger-icon));
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: inline-grid;
    /* The hint and error stack under the label text, in its column (field-parity.visual.md). */
    grid-template-areas:
      'control label'
      '. hint'
      '. error';
    align-items: center;
    column-gap: var(--sta-checkbox-gap, var(--sta-space-2));
    box-sizing: border-box;
    min-inline-size: var(--sta-checkbox-min-size, var(--sta-target-size-min));
    min-block-size: var(--sta-checkbox-min-size, var(--sta-target-size-min));
    color: var(--sta-checkbox-fg, var(--sta-color-text));
    cursor: pointer;
  }

  [part='control'],
  [part='indicator'] {
    grid-area: control;
    justify-self: center;
    inline-size: var(--sta-checkbox-size, var(--sta-size-check));
    block-size: var(--sta-checkbox-size, var(--sta-size-check));
  }

  [part='control'] {
    appearance: none;
    box-sizing: border-box;
    margin: var(--sta-space-0);
    border-width: var(--sta-checkbox-border-width, var(--sta-border-width));
    border-style: solid;
    border-color: var(--sta-checkbox-border-color, var(--sta-color-border));
    border-radius: var(--sta-checkbox-radius, var(--sta-radius-box));
    background-color: var(--sta-checkbox-bg, var(--sta-color-surface));
    cursor: inherit;
    transition-property: background-color, border-color;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  /* Clicks pass through the indicator to the input. */
  [part='indicator'] {
    display: block;
    pointer-events: none;
    color: var(--sta-checkbox-indicator-color, var(--sta-color-action-fg));
  }

  [part='indicator'] svg {
    display: block;
    inline-size: inherit;
    block-size: inherit;
    forced-color-adjust: auto;
  }

  [part='label'] {
    grid-area: label;
  }

  [part='hint'] {
    grid-area: hint;
  }

  [part='error'] {
    grid-area: error;
  }

  /* Indicator: checkmark when checked, dash when indeterminate (which takes precedence). */
  .check,
  .dash {
    display: none;
  }

  :host(:state(checked)) .check {
    display: inline;
  }

  /* The checkmark's path is about 13.5 units long; a 14-unit dash hides it completely. */
  .check {
    stroke-dasharray: 14;
    stroke-dashoffset: 0;
    transition-property: stroke-dashoffset;
    transition-duration: var(--sta-motion-duration-medium);
    transition-timing-function: var(--sta-motion-easing);
  }

  /*
   * Draw only while the user is acting on it (pointer over it or keyboard focus inside), so a
   * checkbox that renders already checked does not animate on page load.
   */
  @starting-style {
    :host(:state(checked)) [part='base']:is(:hover, :focus-within) .check {
      stroke-dashoffset: 14;
    }
  }

  :host(:state(indeterminate)) .check {
    display: none;
  }

  :host(:state(indeterminate)) .dash {
    display: inline;
  }

  :host(:state(checked)) [part='control'],
  :host(:state(indeterminate)) [part='control'] {
    border-color: var(--sta-checkbox-bg-checked, var(--sta-color-action-bg));
    background-color: var(--sta-checkbox-bg-checked, var(--sta-color-action-bg));
  }

  /* Hover only on devices that hover, so touch does not leave a sticky hover color. */
  /* hide-label: the label stays the accessible name but isn't shown (CLAUDE.md section 6, Labels).
     1px is part of the visually-hidden technique, not a theme value (as Copy Button's status). */
  :host([hide-label]) [part='label'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (hover: hover) {
    [part='base']:hover [part='control'] {
      border-color: var(--sta-checkbox-border-color-hover, var(--sta-color-action-bg));
    }

    :host(:state(checked)) [part='base']:hover [part='control'],
    :host(:state(indeterminate)) [part='base']:hover [part='control'] {
      border-color: var(--sta-checkbox-bg-checked-hover, var(--sta-color-action-bg-hover));
      background-color: var(--sta-checkbox-bg-checked-hover, var(--sta-color-action-bg-hover));
    }
  }

  /*
   * Read-only (field-parity.spec.md, decision G; visual spec, open item 1): a raised fill, and a
   * neutral fill with a surface mark when checked, so it reads as fixed without looking disabled.
   * No hover change. Disabled wins, so none of this applies while disabled.
   */
  :host([readonly]:not(:state(disabled))) [part='base'] {
    cursor: default;
  }

  :host([readonly]:not(:state(disabled))) [part='control'],
  :host([readonly]:not(:state(disabled))) [part='base']:hover [part='control'] {
    border-color: var(--sta-checkbox-border-color, var(--sta-color-border));
    background-color: var(--sta-checkbox-bg-readonly, var(--sta-color-surface-raised));
  }

  :host([readonly]:not(:state(disabled)):state(checked)) [part='control'],
  :host([readonly]:not(:state(disabled)):state(checked)) [part='base']:hover [part='control'],
  :host([readonly]:not(:state(disabled)):state(indeterminate)) [part='control'],
  :host([readonly]:not(:state(disabled)):state(indeterminate))
    [part='base']:hover
    [part='control'] {
    border-color: var(--sta-checkbox-bg-checked-readonly, var(--sta-color-text-subtle));
    background-color: var(--sta-checkbox-bg-checked-readonly, var(--sta-color-text-subtle));
  }

  :host([readonly]:not(:state(disabled))) [part='indicator'] {
    color: var(--sta-checkbox-indicator-color, var(--sta-color-surface));
  }

  /* User-invalid: a danger edge on the box, after the checked, hover, and read-only rules. */
  :host(:state(user-invalid)) [part='control'],
  :host(:state(user-invalid)) [part='base']:hover [part='control'] {
    border-color: var(--sta-checkbox-border-color-invalid, var(--sta-color-danger-border));
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='control']:focus-visible {
    outline-style: solid;
    outline-width: var(--sta-checkbox-focus-ring-width, var(--sta-focus-ring-width));
    outline-color: var(--sta-checkbox-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-checkbox-focus-ring-offset, var(--sta-focus-ring-offset));
  }

  [part='control']:focus:not(:focus-visible) {
    outline-style: none;
  }

  /* Disabled: own attribute or a disabled ancestor. After the checked rules, so it wins. */
  :host(:state(disabled)) [part='base'] {
    color: var(--sta-checkbox-fg-disabled, var(--sta-color-disabled-fg));
    cursor: not-allowed;
  }

  :host(:state(disabled)) [part='control'],
  :host(:state(disabled)) [part='base']:hover [part='control'] {
    border-color: var(--sta-checkbox-border-color-disabled, var(--sta-color-disabled-fg));
    background-color: var(--sta-checkbox-bg-disabled, var(--sta-color-disabled-bg));
  }

  :host(:state(disabled)) [part='hint'] {
    color: var(--sta-checkbox-fg-disabled, var(--sta-color-disabled-fg));
  }

  :host(:state(disabled)) [part='indicator'] {
    color: var(--sta-checkbox-fg-disabled, var(--sta-color-disabled-fg));
  }

  /*
   * Forced colors: give the box a ButtonText edge on Canvas, draw the indicator in CanvasText
   * (checked keeps the Canvas background, so state is shown by the mark, not by fill), and use
   * GrayText for disabled. System colors are set only as token values (CLAUDE.md section 4).
   */
  @media (forced-colors: active) {
    :host {
      --sta-checkbox-border-color: ButtonText;
      --sta-checkbox-border-color-hover: ButtonText;
      --sta-checkbox-bg: Canvas;
      --sta-checkbox-bg-checked: Canvas;
      --sta-checkbox-bg-checked-hover: Canvas;
      --sta-checkbox-indicator-color: CanvasText;
      --sta-checkbox-border-color-disabled: GrayText;
      --sta-checkbox-bg-disabled: Canvas;
      --sta-checkbox-fg-disabled: GrayText;
      --sta-checkbox-bg-readonly: Canvas;
      --sta-checkbox-bg-checked-readonly: Canvas;
      --sta-checkbox-border-color-invalid: CanvasText;
      --sta-checkbox-hint-fg: CanvasText;
      --sta-checkbox-error-fg: CanvasText;
    }

    /* The checked rule paints the border with the checked background; keep the edge, hovered
       too (the hover rules are more specific; found in Stage 10). */
    :host(:state(checked):not(:state(disabled))) [part='control'],
    :host(:state(checked):not(:state(disabled))) [part='base']:hover [part='control'],
    :host(:state(indeterminate):not(:state(disabled))) [part='control'],
    :host(:state(indeterminate):not(:state(disabled))) [part='base']:hover [part='control'],
    :host([readonly]:not(:state(disabled)):state(checked)) [part='control'],
    :host([readonly]:not(:state(disabled)):state(checked)) [part='base']:hover [part='control'],
    :host([readonly]:not(:state(disabled)):state(indeterminate)) [part='control'],
    :host([readonly]:not(:state(disabled)):state(indeterminate))
      [part='base']:hover
      [part='control'] {
      border-color: var(--sta-checkbox-border-color);
    }

    :host(:state(user-invalid)) [part='control'] {
      border-color: var(--sta-checkbox-border-color-invalid);
    }
  }
`;
