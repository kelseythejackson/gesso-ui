import { css } from 'lit';

/**
 * Styles for `<sta-steps>` and `<sta-step>`. Every value is a component token with a semantic
 * fallback from src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token
 * values inside the forced-colors blocks. Logical properties only. Values and states:
 * `steps.visual.md`; tokens: steps.spec.md, Tokens.
 *
 * - Horizontal: steps share the row equally, each at least `--sta-steps-item-min-inline-size`;
 *   the label sits under its marker, centered, and the connector runs between markers on their
 *   center line. Vertical: the label beside the marker, the hint under the label, the connector
 *   down to the next marker (assumption 5).
 * - The compact form hides the list (`display: none`, so it leaves the accessibility tree) and
 *   shows the summary; `sta-steps` decides when (decision I).
 * - Status by shape as well as color (WCAG 1.4.1): check (complete), cross (error), a 2px ring
 *   and colored number (current, also a strong label), an open circle (incomplete).
 * - Links and buttons look the same; hover underlines the label and fills the control. Text
 *   steps have no hover or focus.
 * - Motion: colors ease over `--sta-steps-motion-duration` → `--sta-motion-duration-short`, which
 *   is 0s under prefers-reduced-motion. Nothing moves.
 */
export const styles = css`
  :host {
    display: block;
    box-sizing: border-box;
    /* Its width comes from its container, never from its steps: otherwise a container that sizes
       to its content (a centered flex column) grows to the row's width and overflows, and once
       compact it shrinks to the summary and never gives the row room again (decision I). */
    contain: inline-size;
    inline-size: 100%;
    /* With no width given (an inline-block, an auto grid track), it is this wide, never wider than
       its container (CLAUDE.md section 5, All (inline-size containers), Meter's rule). Contained,
       its own width counts as this, not 0. */
    contain-intrinsic-inline-size: var(--sta-steps-min-inline-size, var(--sta-size-steps));
    min-inline-size: min(var(--sta-steps-min-inline-size, var(--sta-size-steps)), 100%);
  }

  :host([hidden]) {
    display: none;
  }

  [part='list'] {
    display: flex;
    gap: var(--sta-steps-gap, var(--sta-space-2));
    margin: var(--sta-space-0);
    padding: var(--sta-space-0);
    list-style: none;
  }

  [part='item'] {
    flex: 1 1 0;
    min-inline-size: var(--sta-steps-item-min-inline-size, var(--sta-size-steps-item));
  }

  :host([orientation='vertical']) [part='list'] {
    flex-direction: column;
  }

  :host([orientation='vertical']) [part='item'] {
    flex: none;
    min-inline-size: var(--sta-space-0);
  }

  [part='summary'] {
    margin: var(--sta-space-0);
    color: var(--sta-steps-summary-color, var(--sta-color-text-subtle));
    font-size: var(--sta-steps-summary-font-size, var(--sta-type-label-md-font-size));
    line-height: var(--sta-steps-summary-line-height, var(--sta-type-label-md-line-height));
    font-weight: var(--sta-type-label-md-font-weight);
    font-variant-numeric: tabular-nums;
  }

  /* Focused only when a step's control was hidden under focus by the compact attribute (focus rules). */
  [part='summary']:focus-visible {
    outline: var(--sta-steps-focus-ring-width, var(--sta-focus-ring-width)) solid
      var(--sta-steps-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-steps-focus-ring-offset, var(--sta-focus-ring-offset));
  }

  [hidden] {
    display: none;
  }

  /* Visually hidden, still read: the button-mode status (as Pagination's). The 1px is part of the
     technique, not a theme value. */
  .read {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    :host {
      --sta-steps-summary-color: CanvasText;
    }
  }
`;

export const stepStyles = css`
  :host {
    display: block;
    /* Private shorthands for the geometry below; each reads its public token. */
    --_sta-steps-marker: var(--sta-steps-marker-size, var(--sta-size-control-sm));
    --_sta-steps-padding: var(--sta-steps-control-padding, var(--sta-space-2));
    --_sta-steps-line: var(--sta-steps-connector-width, var(--sta-border-width-strong));
    --_sta-steps-line-gap: var(--sta-steps-connector-gap, var(--sta-space-2));
    --_sta-steps-gap: var(--sta-steps-gap, var(--sta-space-2));
    --_sta-steps-duration: var(--sta-steps-motion-duration, var(--sta-motion-duration-short));
  }

  :host([hidden]) {
    display: none;
  }

  [hidden] {
    display: none;
  }

  [part='base'] {
    position: relative;
    block-size: 100%;
    box-sizing: border-box;
  }

  [part='base'].horizontal {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  /* The control: a link, a button, or plain text, all drawn the same. */
  [part='control'] {
    /* The visually hidden status word sits inside its control. */
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    gap: var(--sta-space-2);
    max-inline-size: 100%;
    margin: var(--sta-space-0);
    padding: var(--_sta-steps-padding);
    border: var(--sta-space-0);
    border-radius: var(--sta-steps-control-radius, var(--sta-radius-control));
    background-color: transparent;
    color: var(--sta-steps-label-color, var(--sta-color-text));
    font-family: inherit;
    font-size: inherit;
    font-weight: var(--sta-steps-font-weight, var(--sta-type-label-md-font-weight));
    line-height: var(--sta-steps-line-height, var(--sta-type-label-md-line-height));
    text-align: inherit;
    text-decoration-line: none;
    cursor: default;
    transition-property: background-color, color;
    transition-duration: var(--_sta-steps-duration);
    transition-timing-function: var(--sta-motion-easing);
  }

  .horizontal [part='control'] {
    flex-direction: column;
  }

  /* Vertical: the marker stays at the top beside a label that wraps, where the connector starts;
     the label's first line is centered on it. */
  .vertical [part='control'] {
    align-items: flex-start;
  }

  .vertical [part='label'] {
    padding-block-start: max(var(--sta-space-0), (var(--_sta-steps-marker) - 1lh) / 2);
  }

  a[part='control'],
  button[part='control'] {
    cursor: pointer;
  }

  @media (hover: hover) {
    a[part='control']:hover,
    button[part='control']:hover {
      background-color: var(--sta-steps-control-bg-hover, var(--sta-color-surface-hover));
    }

    a[part='control']:hover [part='label'],
    button[part='control']:hover [part='label'] {
      text-decoration-line: underline;
    }
  }

  a[part='control']:active,
  button[part='control']:active {
    background-color: var(--sta-steps-control-bg-hover, var(--sta-color-surface-hover));
  }

  a[part='control']:active [part='label'],
  button[part='control']:active [part='label'] {
    text-decoration-line: underline;
  }

  [part='control']:focus {
    outline: none;
  }

  [part='control']:focus-visible {
    outline: var(--sta-steps-focus-ring-width, var(--sta-focus-ring-width)) solid
      var(--sta-steps-focus-ring-color, var(--sta-focus-ring-color));
    outline-offset: var(--sta-steps-focus-ring-offset, var(--sta-focus-ring-offset));
  }

  :host(:state(current)) [part='control'] {
    font-weight: var(--sta-steps-current-font-weight, var(--sta-font-weight-strong));
  }

  :host(:state(error)) [part='control'] {
    color: var(--sta-steps-error-color, var(--sta-color-danger-fg));
  }

  [part='label'] {
    min-inline-size: var(--sta-space-0);
    overflow-wrap: break-word;
  }

  /* Incomplete: an open circle with the number. */
  [part='marker'] {
    box-sizing: border-box;
    display: inline-grid;
    flex: none;
    place-items: center;
    inline-size: var(--_sta-steps-marker);
    block-size: var(--_sta-steps-marker);
    border: var(--sta-border-width) solid
      var(--sta-steps-marker-border-color, var(--sta-color-border));
    border-radius: var(--sta-radius-full);
    background-color: var(--sta-steps-marker-bg, var(--sta-color-surface));
    color: var(--sta-steps-marker-fg, var(--sta-color-text));
    font-size: var(--sta-steps-marker-font-size, var(--sta-type-label-sm-font-size));
    line-height: var(--sta-steps-marker-line-height, var(--sta-type-label-sm-line-height));
    font-weight: var(--sta-steps-marker-font-weight, var(--sta-font-weight-strong));
    font-variant-numeric: tabular-nums;
    transition-property: background-color, border-color, color;
    transition-duration: var(--_sta-steps-duration);
    transition-timing-function: var(--sta-motion-easing);
  }

  [part='marker'] svg,
  [part='marker'] ::slotted(svg) {
    inline-size: var(--sta-size-icon);
    block-size: var(--sta-size-icon);
  }

  /* Current: a 2px ring and a colored number. */
  :host(:state(current)) [part='marker'] {
    border-width: var(--sta-border-width-strong);
    border-color: var(--sta-steps-current-marker-border-color, var(--sta-color-action-bg));
    background-color: var(--sta-steps-current-marker-bg, var(--sta-color-surface));
    color: var(--sta-steps-current-marker-fg, var(--sta-color-action-bg));
  }

  /* Complete: filled, with the check. */
  :host(:state(complete)) [part='marker'] {
    border-color: var(--sta-steps-complete-marker-bg, var(--sta-color-action-bg));
    background-color: var(--sta-steps-complete-marker-bg, var(--sta-color-action-bg));
    color: var(--sta-steps-complete-marker-fg, var(--sta-color-action-fg));
  }

  /* Error: filled in danger, with the cross. Current with an error keeps a ring, drawn outside
     the fill so it shows (visual spec, states). */
  :host(:state(error)) [part='marker'] {
    border-width: var(--sta-border-width);
    border-color: var(--sta-steps-error-marker-bg, var(--sta-color-danger-solid-bg));
    background-color: var(--sta-steps-error-marker-bg, var(--sta-color-danger-solid-bg));
    color: var(--sta-steps-error-marker-fg, var(--sta-color-danger-solid-fg));
  }

  :host(:state(error):state(current)) [part='marker'] {
    outline: var(--sta-border-width-strong) solid
      var(--sta-steps-error-marker-bg, var(--sta-color-danger-solid-bg));
    outline-offset: var(--sta-border-width-strong);
  }

  [part='hint'] {
    display: block;
    color: var(--sta-steps-hint-color, var(--sta-color-text-subtle));
    font-size: var(--sta-steps-hint-font-size, var(--sta-type-label-sm-font-size));
    line-height: var(--sta-steps-hint-line-height, var(--sta-type-label-sm-line-height));
    font-weight: var(--sta-steps-hint-font-weight, var(--sta-type-label-sm-font-weight));
    letter-spacing: var(--sta-steps-hint-letter-spacing, var(--sta-type-label-sm-letter-spacing));
    padding-inline: var(--_sta-steps-padding);
    overflow-wrap: break-word;
  }

  /* Vertical: the hint lines up with the label, past the marker. */
  .vertical [part='hint'] {
    padding-inline-start: calc(
      var(--_sta-steps-padding) + var(--_sta-steps-marker) + var(--sta-space-2)
    );
    padding-block-end: var(--_sta-steps-padding);
  }

  /* The line to the next marker, a connector-gap clear of each. Horizontal: steps have equal
     widths, so the next marker's center is one step and one gap further along. */
  [part='connector'] {
    position: absolute;
    background-color: var(--sta-steps-connector-color, var(--sta-color-border));
    transition-property: background-color;
    transition-duration: var(--_sta-steps-duration);
    transition-timing-function: var(--sta-motion-easing);
  }

  [part='connector'].done {
    background-color: var(--sta-steps-connector-complete-color, var(--sta-color-action-bg));
  }

  .horizontal [part='connector'] {
    inset-block-start: calc(
      var(--_sta-steps-padding) + (var(--_sta-steps-marker) - var(--_sta-steps-line)) / 2
    );
    inset-inline-start: calc(50% + var(--_sta-steps-marker) / 2 + var(--_sta-steps-line-gap));
    inset-inline-end: calc(
      -50% - var(--_sta-steps-gap) + var(--_sta-steps-marker) / 2 + var(--_sta-steps-line-gap)
    );
    block-size: var(--_sta-steps-line);
  }

  .vertical [part='connector'] {
    inset-inline-start: calc(
      var(--_sta-steps-padding) + (var(--_sta-steps-marker) - var(--_sta-steps-line)) / 2
    );
    inset-block-start: calc(
      var(--_sta-steps-padding) + var(--_sta-steps-marker) + var(--_sta-steps-line-gap)
    );
    inset-block-end: calc(
      var(--_sta-steps-line-gap) - var(--_sta-steps-gap) - var(--_sta-steps-padding)
    );
    inline-size: var(--_sta-steps-line);
  }

  /* Visually hidden, still read: the status word (as Pagination's). The 1px is part of the
     technique, not a theme value. */
  .read {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /*
   * Forced colors (visual spec 6.4): complete and error markers filled in CanvasText with Canvas
   * shapes (told apart by check and cross), the current ring in Highlight, open rings and
   * connectors in CanvasText; labels LinkText, ButtonText, or CanvasText by kind. The markers draw
   * their own fills (forced-color-adjust: none), or the fill would be dropped. Nothing has a
   * shadow, so there is none to remove.
   */
  @media (forced-colors: active) {
    :host {
      --sta-steps-label-color: CanvasText;
      --sta-steps-error-color: CanvasText;
      --sta-steps-hint-color: CanvasText;
      --sta-steps-marker-bg: Canvas;
      --sta-steps-marker-fg: CanvasText;
      --sta-steps-marker-border-color: CanvasText;
      --sta-steps-current-marker-bg: Canvas;
      --sta-steps-current-marker-fg: CanvasText;
      --sta-steps-current-marker-border-color: Highlight;
      --sta-steps-complete-marker-bg: CanvasText;
      --sta-steps-complete-marker-fg: Canvas;
      --sta-steps-error-marker-bg: CanvasText;
      --sta-steps-error-marker-fg: Canvas;
      --sta-steps-connector-color: CanvasText;
      --sta-steps-connector-complete-color: CanvasText;
      --sta-steps-control-bg-hover: Canvas;
      --sta-steps-focus-ring-color: CanvasText;
    }

    :host(:state(link)) {
      --sta-steps-label-color: LinkText;
      --sta-steps-error-color: LinkText;
    }

    :host(:state(choosable):not(:state(link))) {
      --sta-steps-label-color: ButtonText;
      --sta-steps-error-color: ButtonText;
    }

    [part='marker'],
    [part='connector'] {
      forced-color-adjust: none;
    }
  }
`;
