import { css } from 'lit';

/**
 * Styles for gs-switch. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values
 * inside the forced-colors block. Logical properties only.
 *
 * State styling uses custom states set through `ElementInternals`: `:state(checked)` and
 * `:state(disabled)` (which also covers `<fieldset disabled>`). On and off differ by more than
 * color: the thumb sits at inline-start when off and inline-end when on, so it moves to the
 * other side in RTL.
 *
 * Motion: the thumb slides between the ends over `--gs-motion-duration-medium` (a
 * logical margin, so it slides the right way in RTL), and the track's fill and border ease
 * over `--gs-motion-duration-short`. The motion tokens are 0s under
 * prefers-reduced-motion (src/tokens/tokens.css).
 */
export const styles = css`
  :host {
    display: inline-block;
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: inline-grid;
    grid-template-areas: 'track label';
    align-items: center;
    column-gap: var(--gs-switch-gap, var(--gs-space-2));
    box-sizing: border-box;
    min-inline-size: var(--gs-switch-min-size, var(--gs-target-size-min));
    min-block-size: var(--gs-switch-min-size, var(--gs-target-size-min));
    color: var(--gs-switch-fg, var(--gs-color-text));
    cursor: pointer;
  }

  [part='track'] {
    grid-area: track;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    box-sizing: border-box;
    inline-size: var(--gs-switch-track-inline-size, var(--gs-size-switch-inline));
    block-size: var(--gs-switch-track-block-size, var(--gs-size-switch-block));
    /* Keeps the thumb off the border at both ends, as it is above and below. */
    padding-inline: var(--gs-switch-border-width, var(--gs-border-width));
    border-width: var(--gs-switch-border-width, var(--gs-border-width));
    border-style: solid;
    border-color: var(--gs-switch-border-color, var(--gs-color-border));
    border-radius: var(--gs-switch-radius, var(--gs-radius-full));
    background-color: var(--gs-switch-track-bg, var(--gs-color-surface));
    transition-property: background-color, border-color;
    transition-duration: var(--gs-motion-duration-short);
    transition-timing-function: var(--gs-motion-easing);
  }

  [part='thumb'] {
    flex: none;
    inline-size: var(--gs-switch-thumb-size, var(--gs-size-switch-thumb));
    block-size: var(--gs-switch-thumb-size, var(--gs-size-switch-thumb));
    margin-inline-start: var(--gs-space-0);
    border-radius: var(--gs-switch-radius, var(--gs-radius-full));
    background-color: var(--gs-switch-thumb-bg, var(--gs-color-border));
    transition-property: margin-inline-start, background-color;
    transition-duration: var(--gs-motion-duration-medium);
    transition-timing-function: var(--gs-motion-easing);
  }

  [part='label'] {
    grid-area: label;
  }

  /* On: the thumb moves to inline-end (left in RTL) and the track fills. */
  :host(:state(checked)) [part='track'] {
    border-color: var(--gs-switch-track-bg-checked, var(--gs-color-action-bg));
    background-color: var(--gs-switch-track-bg-checked, var(--gs-color-action-bg));
  }

  /* Travel = track width minus the thumb, both borders, and both inline paddings. */
  :host(:state(checked)) [part='thumb'] {
    margin-inline-start: calc(
      var(--gs-switch-track-inline-size, var(--gs-size-switch-inline)) - var(
          --gs-switch-thumb-size,
          var(--gs-size-switch-thumb)
        ) -
        4 * var(--gs-switch-border-width, var(--gs-border-width))
    );
    background-color: var(--gs-switch-thumb-bg-checked, var(--gs-color-action-fg));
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
      border-color: var(--gs-switch-border-color-hover, var(--gs-color-action-bg));
    }

    :host(:state(checked)) [part='base']:hover [part='track'] {
      border-color: var(--gs-switch-track-bg-checked-hover, var(--gs-color-action-bg-hover));
      background-color: var(--gs-switch-track-bg-checked-hover, var(--gs-color-action-bg-hover));
    }
  }

  /* Focus: the host is the focus target; the ring goes around track and label. */
  :host(:focus-visible) {
    outline-style: solid;
    outline-width: var(--gs-switch-focus-ring-width, var(--gs-focus-ring-width));
    outline-color: var(--gs-switch-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-switch-focus-ring-offset, var(--gs-focus-ring-offset));
  }

  :host(:focus:not(:focus-visible)) {
    outline-style: none;
  }

  /* Disabled: own attribute or a disabled ancestor. After the on and hover rules, so it wins. */
  :host(:state(disabled)) [part='base'] {
    color: var(--gs-switch-fg-disabled, var(--gs-color-disabled-fg));
    cursor: not-allowed;
  }

  :host(:state(disabled)) [part='track'],
  :host(:state(disabled)) [part='base']:hover [part='track'] {
    border-color: var(--gs-switch-fg-disabled, var(--gs-color-disabled-fg));
    background-color: var(--gs-switch-bg-disabled, var(--gs-color-disabled-bg));
  }

  :host(:state(disabled)) [part='thumb'] {
    background-color: var(--gs-switch-fg-disabled, var(--gs-color-disabled-fg));
  }

  /*
   * Forced colors: browsers give an ARIA role no system colors, so set them all. The track has
   * a ButtonText edge; the thumb is ButtonText on Canvas when off and HighlightText on
   * Highlight when on; disabled uses GrayText. The thumb's position still shows the state.
   * System colors are set only as token values (CLAUDE.md section 4).
   */
  @media (forced-colors: active) {
    :host {
      --gs-switch-border-color: ButtonText;
      --gs-switch-border-color-hover: ButtonText;
      --gs-switch-track-bg: Canvas;
      --gs-switch-track-bg-checked: Highlight;
      --gs-switch-track-bg-checked-hover: Highlight;
      --gs-switch-thumb-bg: ButtonText;
      --gs-switch-thumb-bg-checked: HighlightText;
      --gs-switch-bg-disabled: Canvas;
      --gs-switch-fg-disabled: GrayText;
    }
  }
`;
