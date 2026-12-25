import { css } from 'lit';

/**
 * Styles for sta-meter. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values inside
 * the forced-colors block. Logical properties only, so the fill grows from the inline start.
 *
 * Layout: the label on its own row; the bar and the value text below it, side by side.
 *
 * Regions (decision E): the fill takes the tone tokens Alert uses (success, warning, danger
 * borders) for good, fair, and poor, at 3:1 or more against the track; with no region it is the
 * text color. The region is also meant to be in the value text, so it isn't shown by color alone.
 *
 * The native `<meter>` is visually hidden (decision B), with Copy Button's technique; the 1px box
 * is part of that technique, not a theme value.
 *
 * Forced colors: backgrounds are removed in this mode, so the fill opts out of the adjustment and
 * paints `CanvasText` itself; the track keeps a `CanvasText` border.
 *
 * Motion: the fill's size eases over the short duration, 0s under reduced motion.
 */
export const styles = css`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    position: relative;
    display: grid;
    /* The value text takes at most 40% of the width and wraps, so a long text never squeezes
       the bar (found in Stage 8); a layout proportion, not a theme value. */
    grid-template-columns: 1fr fit-content(40%);
    align-items: center;
    column-gap: var(--sta-meter-gap, var(--sta-space-2));
    row-gap: var(--sta-meter-gap, var(--sta-space-1));
  }

  [part='label'] {
    grid-column: 1 / -1;
    font-weight: var(--sta-font-weight-medium);
  }

  [part='label'][hidden] {
    display: none;
  }

  [part='track'] {
    box-sizing: border-box;
    /* A drawn bar has no width of its own; without this, a meter in a shrink-to-fit container
       (a flex row, a centered canvas) collapsed to its label's width (found in Stage 8). */
    min-inline-size: var(--sta-meter-min-inline-size, var(--sta-size-meter));
    block-size: var(--sta-meter-block-size, var(--sta-space-2));
    overflow: hidden;
    border: var(--sta-border-width) solid var(--sta-meter-track-border, var(--sta-color-border));
    border-radius: var(--sta-meter-radius, var(--sta-radius-full));
    background-color: var(--sta-meter-track-bg, var(--sta-color-surface-hover));
  }

  [part~='fill'] {
    block-size: 100%;
    background-color: var(--sta-meter-fill, var(--sta-color-text));
    transition-property: inline-size, background-color;
    transition-duration: var(--sta-motion-duration-short);
    transition-timing-function: var(--sta-motion-easing);
  }

  [part~='fill-good'] {
    background-color: var(--sta-meter-fill-good, var(--sta-color-success-border));
  }

  [part~='fill-fair'] {
    background-color: var(--sta-meter-fill-fair, var(--sta-color-warning-border));
  }

  [part~='fill-poor'] {
    background-color: var(--sta-meter-fill-poor, var(--sta-color-danger-border));
  }

  [part='value'] {
    font-variant-numeric: tabular-nums;
  }

  /* The native meter stays in the accessibility tree but out of sight (decision B); the same
     technique as Copy Button's status region. */
  [part='native'] {
    appearance: none;
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: var(--sta-space-0);
    padding: var(--sta-space-0);
    border: none;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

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

  @media (forced-colors: active) {
    :host {
      --sta-meter-track-border: CanvasText;
      --sta-meter-fill: CanvasText;
      --sta-meter-fill-good: CanvasText;
      --sta-meter-fill-fair: CanvasText;
      --sta-meter-fill-poor: CanvasText;
    }

    [part~='fill'] {
      forced-color-adjust: none;
    }
  }
`;
