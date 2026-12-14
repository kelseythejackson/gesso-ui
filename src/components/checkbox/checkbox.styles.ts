import { css } from 'lit';

/**
 * Styles for gs-checkbox. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values
 * inside the forced-colors block. Logical properties only.
 *
 * State styling uses custom states set through `ElementInternals` (`:state(checked)`,
 * `:state(indeterminate)`, `:state(disabled)`); `disabled` also covers `<fieldset disabled>`.
 *
 * The native input is the box (`appearance: none`); the checkmark or dash is an SVG layered
 * over it in the same grid area, drawn with `currentColor` so forced colors keep it visible.
 *
 * Motion: the box's fill and border ease over `--gs-motion-duration-short`, and the
 * checkmark draws in over `--gs-motion-duration-medium` (a stroke-dashoffset transition
 * started from `@starting-style`, since the mark goes from display: none; only while hovered
 * or focused, so nothing animates on page load). The motion tokens
 * are 0s under prefers-reduced-motion (src/tokens/tokens.css), so the mark simply appears.
 */
export const styles = css`
  :host {
    display: inline-block;
    --_gs-field-hint-fg: var(--gs-checkbox-hint-fg, var(--gs-color-text-subtle));
    --_gs-field-error-fg: var(--gs-checkbox-error-fg, var(--gs-color-danger-icon));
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
    column-gap: var(--gs-checkbox-gap, var(--gs-space-2));
    box-sizing: border-box;
    min-inline-size: var(--gs-checkbox-min-size, var(--gs-target-size-min));
    min-block-size: var(--gs-checkbox-min-size, var(--gs-target-size-min));
    color: var(--gs-checkbox-fg, var(--gs-color-text));
    cursor: pointer;
  }

  [part='control'],
  [part='indicator'] {
    grid-area: control;
    justify-self: center;
    inline-size: var(--gs-checkbox-size, var(--gs-size-check));
    block-size: var(--gs-checkbox-size, var(--gs-size-check));
  }

  [part='control'] {
    appearance: none;
    box-sizing: border-box;
    margin: var(--gs-space-0);
    border-width: var(--gs-checkbox-border-width, var(--gs-border-width));
    border-style: solid;
    border-color: var(--gs-checkbox-border-color, var(--gs-color-border));
    border-radius: var(--gs-checkbox-radius, var(--gs-radius-box));
    background-color: var(--gs-checkbox-bg, var(--gs-color-surface));
    cursor: inherit;
    transition-property: background-color, border-color;
    transition-duration: var(--gs-motion-duration-short);
    transition-timing-function: var(--gs-motion-easing);
  }

  /* Clicks pass through the indicator to the input. */
  [part='indicator'] {
    display: block;
    pointer-events: none;
    color: var(--gs-checkbox-indicator-color, var(--gs-color-action-fg));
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
    transition-duration: var(--gs-motion-duration-medium);
    transition-timing-function: var(--gs-motion-easing);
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
    border-color: var(--gs-checkbox-bg-checked, var(--gs-color-action-bg));
    background-color: var(--gs-checkbox-bg-checked, var(--gs-color-action-bg));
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
      border-color: var(--gs-checkbox-border-color-hover, var(--gs-color-action-bg));
    }

    :host(:state(checked)) [part='base']:hover [part='control'],
    :host(:state(indeterminate)) [part='base']:hover [part='control'] {
      border-color: var(--gs-checkbox-bg-checked-hover, var(--gs-color-action-bg-hover));
      background-color: var(--gs-checkbox-bg-checked-hover, var(--gs-color-action-bg-hover));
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
    border-color: var(--gs-checkbox-border-color, var(--gs-color-border));
    background-color: var(--gs-checkbox-bg-readonly, var(--gs-color-surface-raised));
  }

  :host([readonly]:not(:state(disabled)):state(checked)) [part='control'],
  :host([readonly]:not(:state(disabled)):state(checked)) [part='base']:hover [part='control'],
  :host([readonly]:not(:state(disabled)):state(indeterminate)) [part='control'],
  :host([readonly]:not(:state(disabled)):state(indeterminate))
    [part='base']:hover
    [part='control'] {
    border-color: var(--gs-checkbox-bg-checked-readonly, var(--gs-color-text-subtle));
    background-color: var(--gs-checkbox-bg-checked-readonly, var(--gs-color-text-subtle));
  }

  :host([readonly]:not(:state(disabled))) [part='indicator'] {
    color: var(--gs-checkbox-indicator-color, var(--gs-color-surface));
  }

  /* User-invalid: a danger edge on the box, after the checked, hover, and read-only rules. */
  :host(:state(user-invalid)) [part='control'],
  :host(:state(user-invalid)) [part='base']:hover [part='control'] {
    border-color: var(--gs-checkbox-border-color-invalid, var(--gs-color-danger-border));
  }

  /* Focus: replace the UA ring only where a visible replacement is drawn (CLAUDE.md 3.5). */
  [part='control']:focus-visible {
    outline-style: solid;
    outline-width: var(--gs-checkbox-focus-ring-width, var(--gs-focus-ring-width));
    outline-color: var(--gs-checkbox-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-checkbox-focus-ring-offset, var(--gs-focus-ring-offset));
  }

  [part='control']:focus:not(:focus-visible) {
    outline-style: none;
  }

  /* Disabled: own attribute or a disabled ancestor. After the checked rules, so it wins. */
  :host(:state(disabled)) [part='base'] {
    color: var(--gs-checkbox-fg-disabled, var(--gs-color-disabled-fg));
    cursor: not-allowed;
  }

  :host(:state(disabled)) [part='control'],
  :host(:state(disabled)) [part='base']:hover [part='control'] {
    border-color: var(--gs-checkbox-border-color-disabled, var(--gs-color-disabled-fg));
    background-color: var(--gs-checkbox-bg-disabled, var(--gs-color-disabled-bg));
  }

  :host(:state(disabled)) [part='hint'] {
    color: var(--gs-checkbox-fg-disabled, var(--gs-color-disabled-fg));
  }

  :host(:state(disabled)) [part='indicator'] {
    color: var(--gs-checkbox-fg-disabled, var(--gs-color-disabled-fg));
  }

  /*
   * Forced colors: give the box a ButtonText edge on Canvas, draw the indicator in CanvasText
   * (checked keeps the Canvas background, so state is shown by the mark, not by fill), and use
   * GrayText for disabled. System colors are set only as token values (CLAUDE.md section 4).
   */
  @media (forced-colors: active) {
    :host {
      --gs-checkbox-border-color: ButtonText;
      --gs-checkbox-border-color-hover: ButtonText;
      --gs-checkbox-bg: Canvas;
      --gs-checkbox-bg-checked: Canvas;
      --gs-checkbox-bg-checked-hover: Canvas;
      --gs-checkbox-indicator-color: CanvasText;
      --gs-checkbox-border-color-disabled: GrayText;
      --gs-checkbox-bg-disabled: Canvas;
      --gs-checkbox-fg-disabled: GrayText;
      --gs-checkbox-bg-readonly: Canvas;
      --gs-checkbox-bg-checked-readonly: Canvas;
      --gs-checkbox-border-color-invalid: CanvasText;
      --gs-checkbox-hint-fg: CanvasText;
      --gs-checkbox-error-fg: CanvasText;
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
      border-color: var(--gs-checkbox-border-color);
    }

    :host(:state(user-invalid)) [part='control'] {
      border-color: var(--gs-checkbox-border-color-invalid);
    }
  }
`;
