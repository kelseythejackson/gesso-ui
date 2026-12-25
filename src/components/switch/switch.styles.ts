import { css } from 'lit';

/**
 * Styles for sta-switch. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values
 * inside the forced-colors block. Logical properties only.
 *
 * State styling uses custom states set through `ElementInternals`: `:state(checked)` and
 * `:state(disabled)` (which also covers `<fieldset disabled>`). On and off differ by more than
 * color: the thumb sits at inline-start when off and inline-end when on, so it moves to the
 * other side in RTL.
 *
 * Motion: the thumb slides between the ends over `--sta-motion-duration-medium` (a
 * logical margin, so it slides the right way in RTL), and the track's fill and border ease
 * over `--sta-motion-duration-short`. The motion tokens are 0s under
 * prefers-reduced-motion (src/tokens/tokens.css).
 */
export const styles = css`
  :host {
    display: inline-block;
    --_sta-field-hint-fg: var(--sta-switch-hint-fg, var(--sta-color-text-subtle));
    --_sta-field-error-fg: var(--sta-switch-error-fg, var(--sta-color-danger-icon));
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: inline-grid;
    /* The hint and error stack under the label text, in its column (field-parity.visual.md). */
    grid-template-areas:
      'track label'
      '. hint'
      '. error';
    align-items: center;
    column-gap: var(--sta-switch-gap, var(--sta-space-2));
    box-sizing: border-box;
    min-inline-size: var(--sta-switch-min-size, var(--sta-target-size-min));
    min-block-size: var(--sta-switch-min-size, var(--sta-target-size-min));
    color: var(--sta-switch-fg, var(--sta-color-text));
    cursor: pointer;
  }

  [part='track'] {
    grid-area: track;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    box-sizing: border-box;
    inline-size: var(--sta-switch-track-inline-size, var(--sta-size-switch-inline));
    block-size: var(--sta-switch-track-block-size, var(--sta-size-switch-block));
    /* Keeps the thumb off the border at both ends, as it is above and below. */
    padding-inline: var(--sta-switch-border-width, var(--sta-border-width));
    border-width: var(--sta-switch-border-width, var(--sta-border-width));
    border-style: solid;
    border-color: var(--sta-switch-border-color, var(--sta-color-border));
    border-radius: var(--sta-switch-radius, var(--sta-radius-full));
    background-color: var(--sta-switch-track-bg, var(--sta-color-surface));
    transition-property: background-color, border-color;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  [part='thumb'] {
    flex: none;
    inline-size: var(--sta-switch-thumb-size, var(--sta-size-switch-thumb));
    block-size: var(--sta-switch-thumb-size, var(--sta-size-switch-thumb));
    margin-inline-start: var(--sta-space-0);
    border-radius: var(--sta-switch-radius, var(--sta-radius-full));
    background-color: var(--sta-switch-thumb-bg, var(--sta-color-border));
    transition-property: margin-inline-start, background-color;
    transition-duration: var(--sta-motion-duration-medium);
    transition-timing-function: var(--sta-motion-easing);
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

  /* On: the thumb moves to inline-end (left in RTL) and the track fills. */
  :host(:state(checked)) [part='track'] {
    border-color: var(--sta-switch-track-bg-checked, var(--sta-color-action-bg));
    background-color: var(--sta-switch-track-bg-checked, var(--sta-color-action-bg));
  }

  /* Travel = track width minus the thumb, both borders, and both inline paddings. */
  :host(:state(checked)) [part='thumb'] {
    margin-inline-start: calc(
      var(--sta-switch-track-inline-size, var(--sta-size-switch-inline)) - var(
          --sta-switch-thumb-size,
          var(--sta-size-switch-thumb)
        ) -
        4 * var(--sta-switch-border-width, var(--sta-border-width))
    );
    background-color: var(--sta-switch-thumb-bg-checked, var(--sta-color-action-fg));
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
    [part='base']:hover [part='track'] {
      border-color: var(--sta-switch-border-color-hover, var(--sta-color-action-bg));
    }

    :host(:state(checked)) [part='base']:hover [part='track'] {
      border-color: var(--sta-switch-track-bg-checked-hover, var(--sta-color-action-bg-hover));
      background-color: var(--sta-switch-track-bg-checked-hover, var(--sta-color-action-bg-hover));
    }
  }

  /*
   * Read-only (field-parity.spec.md, decision G; visual spec, open item 1): a raised track when
   * off; a neutral track with a surface thumb when on. No hover change. Disabled wins.
   */
  :host([readonly]:not(:state(disabled))) [part='base'] {
    cursor: default;
  }

  :host([readonly]:not(:state(disabled))) [part='track'],
  :host([readonly]:not(:state(disabled))) [part='base']:hover [part='track'] {
    border-color: var(--sta-switch-border-color, var(--sta-color-border));
    background-color: var(--sta-switch-bg-readonly, var(--sta-color-surface-raised));
  }

  :host([readonly]:not(:state(disabled)):state(checked)) [part='track'],
  :host([readonly]:not(:state(disabled)):state(checked)) [part='base']:hover [part='track'] {
    border-color: var(--sta-switch-bg-checked-readonly, var(--sta-color-text-subtle));
    background-color: var(--sta-switch-bg-checked-readonly, var(--sta-color-text-subtle));
  }

  :host([readonly]:not(:state(disabled)):state(checked)) [part='thumb'] {
    background-color: var(--sta-switch-thumb-bg-checked, var(--sta-color-surface));
  }

  /* User-invalid: a danger edge on the track, after the on, hover, and read-only rules. */
  :host(:state(user-invalid)) [part='track'],
  :host(:state(user-invalid)) [part='base']:hover [part='track'] {
    border-color: var(--sta-switch-border-color-invalid, var(--sta-color-danger-border));
  }

  /* Focus: the host is the focus target; the ring goes around track and label. */
  :host(:focus-visible) {
    outline-style: solid;
    outline-width: var(--sta-switch-focus-ring-width, var(--sta-focus-ring-width));
    outline-color: var(--sta-switch-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-switch-focus-ring-offset, var(--sta-focus-ring-offset));
  }

  :host(:focus:not(:focus-visible)) {
    outline-style: none;
  }

  /* Disabled: own attribute or a disabled ancestor. After the on and hover rules, so it wins. */
  :host(:state(disabled)) [part='base'] {
    color: var(--sta-switch-fg-disabled, var(--sta-color-disabled-fg));
    cursor: not-allowed;
  }

  :host(:state(disabled)) [part='track'],
  :host(:state(disabled)) [part='base']:hover [part='track'] {
    border-color: var(--sta-switch-fg-disabled, var(--sta-color-disabled-fg));
    background-color: var(--sta-switch-bg-disabled, var(--sta-color-disabled-bg));
  }

  :host(:state(disabled)) [part='hint'] {
    color: var(--sta-switch-fg-disabled, var(--sta-color-disabled-fg));
  }

  :host(:state(disabled)) [part='thumb'] {
    background-color: var(--sta-switch-fg-disabled, var(--sta-color-disabled-fg));
  }

  /*
   * Forced colors: browsers give an ARIA role no system colors, so set them all. The track has
   * a ButtonText edge; the thumb is ButtonText on Canvas when off and HighlightText on
   * Highlight when on; disabled uses GrayText. The thumb's position still shows the state.
   * System colors are set only as token values (CLAUDE.md section 4).
   */
  @media (forced-colors: active) {
    :host {
      --sta-switch-border-color: ButtonText;
      --sta-switch-border-color-hover: ButtonText;
      --sta-switch-track-bg: Canvas;
      --sta-switch-track-bg-checked: Highlight;
      --sta-switch-track-bg-checked-hover: Highlight;
      --sta-switch-thumb-bg: ButtonText;
      --sta-switch-thumb-bg-checked: HighlightText;
      --sta-switch-bg-disabled: Canvas;
      --sta-switch-fg-disabled: GrayText;
      --sta-switch-bg-readonly: Canvas;
      --sta-switch-bg-checked-readonly: Highlight;
      --sta-switch-border-color-invalid: CanvasText;
      --sta-switch-hint-fg: CanvasText;
      --sta-switch-error-fg: CanvasText;
    }
  }
`;
