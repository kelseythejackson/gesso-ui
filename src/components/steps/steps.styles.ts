import { css } from 'lit';

/**
 * Styles for `<gs-steps>` and `<gs-step>`. Every value is a component token with a semantic
 * fallback from src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token
 * values inside the forced-colors blocks. Logical properties only. Values and states:
 * `steps.visual.md`; tokens: steps.spec.md, Tokens.
 *
 * - Horizontal: steps share the row equally, each at least `--gs-steps-item-min-inline-size`;
 *   the label sits under its marker, centered, and the connector runs between markers on their
 *   center line. Vertical: the label beside the marker, the hint under the label, the connector
 *   down to the next marker (assumption 5).
 * - The compact form hides the list (`display: none`, so it leaves the accessibility tree) and
 *   shows the summary; `gs-steps` decides when (decision I).
 * - Status by shape as well as color (WCAG 1.4.1): check (complete), cross (error), a 2px ring
 *   and colored number (current, also a strong label), an open circle (incomplete).
 * - Links and buttons look the same; hover underlines the label and fills the control. Text
 *   steps have no hover or focus.
 * - Motion: colors ease over `--gs-steps-motion-duration` → `--gs-motion-duration-short`, which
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
    contain-intrinsic-inline-size: var(--gs-steps-min-inline-size, var(--gs-size-steps));
    min-inline-size: min(var(--gs-steps-min-inline-size, var(--gs-size-steps)), 100%);
  }

  :host([hidden]) {
    display: none;
  }

  [part='list'] {
    display: flex;
    gap: var(--gs-steps-gap, var(--gs-space-2));
    margin: var(--gs-space-0);
    padding: var(--gs-space-0);
    list-style: none;
  }

  [part='item'] {
    flex: 1 1 0;
    min-inline-size: var(--gs-steps-item-min-inline-size, var(--gs-size-steps-item));
  }

  :host([orientation='vertical']) [part='list'] {
    flex-direction: column;
  }

  :host([orientation='vertical']) [part='item'] {
    flex: none;
    min-inline-size: var(--gs-space-0);
  }

  [part='summary'] {
    margin: var(--gs-space-0);
    color: var(--gs-steps-summary-color, var(--gs-color-text-subtle));
    font-size: var(--gs-steps-summary-font-size, var(--gs-type-label-md-font-size));
    line-height: var(--gs-steps-summary-line-height, var(--gs-type-label-md-line-height));
    font-weight: var(--gs-type-label-md-font-weight);
    font-variant-numeric: tabular-nums;
  }

  /* Focused only when a step's control was hidden under focus by the compact attribute (focus rules). */
  [part='summary']:focus-visible {
    outline: var(--gs-steps-focus-ring-width, var(--gs-focus-ring-width)) solid
      var(--gs-steps-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-steps-focus-ring-offset, var(--gs-focus-ring-offset));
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
      --gs-steps-summary-color: CanvasText;
    }
  }
`;

export const stepStyles = css`
  :host {
    display: block;
    /* Private shorthands for the geometry below; each reads its public token. */
    --_gs-steps-marker: var(--gs-steps-marker-size, var(--gs-size-control-sm));
    --_gs-steps-padding: var(--gs-steps-control-padding, var(--gs-space-2));
    --_gs-steps-line: var(--gs-steps-connector-width, var(--gs-border-width-strong));
    --_gs-steps-line-gap: var(--gs-steps-connector-gap, var(--gs-space-2));
    --_gs-steps-gap: var(--gs-steps-gap, var(--gs-space-2));
    --_gs-steps-duration: var(--gs-steps-motion-duration, var(--gs-motion-duration-short));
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
    gap: var(--gs-space-2);
    max-inline-size: 100%;
    margin: var(--gs-space-0);
    padding: var(--_gs-steps-padding);
    border: var(--gs-space-0);
    border-radius: var(--gs-steps-control-radius, var(--gs-radius-control));
    background-color: transparent;
    color: var(--gs-steps-label-color, var(--gs-color-text));
    font-family: inherit;
    font-size: inherit;
    font-weight: var(--gs-steps-font-weight, var(--gs-type-label-md-font-weight));
    line-height: var(--gs-steps-line-height, var(--gs-type-label-md-line-height));
    text-align: inherit;
    text-decoration-line: none;
    cursor: default;
    transition-property: background-color, color;
    transition-duration: var(--_gs-steps-duration);
    transition-timing-function: var(--gs-motion-easing);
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
    padding-block-start: max(var(--gs-space-0), (var(--_gs-steps-marker) - 1lh) / 2);
  }

  a[part='control'],
  button[part='control'] {
    cursor: pointer;
  }

  @media (hover: hover) {
    a[part='control']:hover,
    button[part='control']:hover {
      background-color: var(--gs-steps-control-bg-hover, var(--gs-color-surface-hover));
    }

    a[part='control']:hover [part='label'],
    button[part='control']:hover [part='label'] {
      text-decoration-line: underline;
    }
  }

  a[part='control']:active,
  button[part='control']:active {
    background-color: var(--gs-steps-control-bg-hover, var(--gs-color-surface-hover));
  }

  a[part='control']:active [part='label'],
  button[part='control']:active [part='label'] {
    text-decoration-line: underline;
  }

  [part='control']:focus {
    outline: none;
  }

  [part='control']:focus-visible {
    outline: var(--gs-steps-focus-ring-width, var(--gs-focus-ring-width)) solid
      var(--gs-steps-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-steps-focus-ring-offset, var(--gs-focus-ring-offset));
  }

  :host(:state(current)) [part='control'] {
    font-weight: var(--gs-steps-current-font-weight, var(--gs-font-weight-strong));
  }

  :host(:state(error)) [part='control'] {
    color: var(--gs-steps-error-color, var(--gs-color-danger-fg));
  }

  [part='label'] {
    min-inline-size: var(--gs-space-0);
    overflow-wrap: break-word;
  }

  /* Incomplete: an open circle with the number. */
  [part='marker'] {
    box-sizing: border-box;
    display: inline-grid;
    flex: none;
    place-items: center;
    inline-size: var(--_gs-steps-marker);
    block-size: var(--_gs-steps-marker);
    border: var(--gs-border-width) solid var(--gs-steps-marker-border-color, var(--gs-color-border));
    border-radius: var(--gs-radius-full);
    background-color: var(--gs-steps-marker-bg, var(--gs-color-surface));
    color: var(--gs-steps-marker-fg, var(--gs-color-text));
    font-size: var(--gs-steps-marker-font-size, var(--gs-type-label-sm-font-size));
    line-height: var(--gs-steps-marker-line-height, var(--gs-type-label-sm-line-height));
    font-weight: var(--gs-steps-marker-font-weight, var(--gs-font-weight-strong));
    font-variant-numeric: tabular-nums;
    transition-property: background-color, border-color, color;
    transition-duration: var(--_gs-steps-duration);
    transition-timing-function: var(--gs-motion-easing);
  }

  [part='marker'] svg,
  [part='marker'] ::slotted(svg) {
    inline-size: var(--gs-size-icon);
    block-size: var(--gs-size-icon);
  }

  /* Current: a 2px ring and a colored number. */
  :host(:state(current)) [part='marker'] {
    border-width: var(--gs-border-width-strong);
    border-color: var(--gs-steps-current-marker-border-color, var(--gs-color-action-bg));
    background-color: var(--gs-steps-current-marker-bg, var(--gs-color-surface));
    color: var(--gs-steps-current-marker-fg, var(--gs-color-action-bg));
  }

  /* Complete: filled, with the check. */
  :host(:state(complete)) [part='marker'] {
    border-color: var(--gs-steps-complete-marker-bg, var(--gs-color-action-bg));
    background-color: var(--gs-steps-complete-marker-bg, var(--gs-color-action-bg));
    color: var(--gs-steps-complete-marker-fg, var(--gs-color-action-fg));
  }

  /* Error: filled in danger, with the cross. Current with an error keeps a ring, drawn outside
     the fill so it shows (visual spec, states). */
  :host(:state(error)) [part='marker'] {
    border-width: var(--gs-border-width);
    border-color: var(--gs-steps-error-marker-bg, var(--gs-color-danger-solid-bg));
    background-color: var(--gs-steps-error-marker-bg, var(--gs-color-danger-solid-bg));
    color: var(--gs-steps-error-marker-fg, var(--gs-color-danger-solid-fg));
  }

  :host(:state(error):state(current)) [part='marker'] {
    outline: var(--gs-border-width-strong) solid
      var(--gs-steps-error-marker-bg, var(--gs-color-danger-solid-bg));
    outline-offset: var(--gs-border-width-strong);
  }

  [part='hint'] {
    display: block;
    color: var(--gs-steps-hint-color, var(--gs-color-text-subtle));
    font-size: var(--gs-steps-hint-font-size, var(--gs-type-label-sm-font-size));
    line-height: var(--gs-steps-hint-line-height, var(--gs-type-label-sm-line-height));
    font-weight: var(--gs-steps-hint-font-weight, var(--gs-type-label-sm-font-weight));
    letter-spacing: var(--gs-steps-hint-letter-spacing, var(--gs-type-label-sm-letter-spacing));
    padding-inline: var(--_gs-steps-padding);
    overflow-wrap: break-word;
  }

  /* Vertical: the hint lines up with the label, past the marker. */
  .vertical [part='hint'] {
    padding-inline-start: calc(
      var(--_gs-steps-padding) + var(--_gs-steps-marker) + var(--gs-space-2)
    );
    padding-block-end: var(--_gs-steps-padding);
  }

  /* The line to the next marker, a connector-gap clear of each. Horizontal: steps have equal
     widths, so the next marker's center is one step and one gap further along. */
  [part='connector'] {
    position: absolute;
    background-color: var(--gs-steps-connector-color, var(--gs-color-border));
    transition-property: background-color;
    transition-duration: var(--_gs-steps-duration);
    transition-timing-function: var(--gs-motion-easing);
  }

  [part='connector'].done {
    background-color: var(--gs-steps-connector-complete-color, var(--gs-color-action-bg));
  }

  .horizontal [part='connector'] {
    inset-block-start: calc(
      var(--_gs-steps-padding) + (var(--_gs-steps-marker) - var(--_gs-steps-line)) / 2
    );
    inset-inline-start: calc(50% + var(--_gs-steps-marker) / 2 + var(--_gs-steps-line-gap));
    inset-inline-end: calc(
      -50% - var(--_gs-steps-gap) + var(--_gs-steps-marker) / 2 + var(--_gs-steps-line-gap)
    );
    block-size: var(--_gs-steps-line);
  }

  .vertical [part='connector'] {
    inset-inline-start: calc(
      var(--_gs-steps-padding) + (var(--_gs-steps-marker) - var(--_gs-steps-line)) / 2
    );
    inset-block-start: calc(
      var(--_gs-steps-padding) + var(--_gs-steps-marker) + var(--_gs-steps-line-gap)
    );
    inset-block-end: calc(
      var(--_gs-steps-line-gap) - var(--_gs-steps-gap) - var(--_gs-steps-padding)
    );
    inline-size: var(--_gs-steps-line);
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
      --gs-steps-label-color: CanvasText;
      --gs-steps-error-color: CanvasText;
      --gs-steps-hint-color: CanvasText;
      --gs-steps-marker-bg: Canvas;
      --gs-steps-marker-fg: CanvasText;
      --gs-steps-marker-border-color: CanvasText;
      --gs-steps-current-marker-bg: Canvas;
      --gs-steps-current-marker-fg: CanvasText;
      --gs-steps-current-marker-border-color: Highlight;
      --gs-steps-complete-marker-bg: CanvasText;
      --gs-steps-complete-marker-fg: Canvas;
      --gs-steps-error-marker-bg: CanvasText;
      --gs-steps-error-marker-fg: Canvas;
      --gs-steps-connector-color: CanvasText;
      --gs-steps-connector-complete-color: CanvasText;
      --gs-steps-control-bg-hover: Canvas;
      --gs-steps-focus-ring-color: CanvasText;
    }

    :host(:state(link)) {
      --gs-steps-label-color: LinkText;
      --gs-steps-error-color: LinkText;
    }

    :host(:state(choosable):not(:state(link))) {
      --gs-steps-label-color: ButtonText;
      --gs-steps-error-color: ButtonText;
    }

    [part='marker'],
    [part='connector'] {
      forced-color-adjust: none;
    }
  }
`;
