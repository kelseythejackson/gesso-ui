import { css } from 'lit';

/**
 * Styles for sta-tooltip. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only as token values
 * inside the forced-colors block. Logical properties only. Positioning comes from
 * `anchoredPopupStyles` (src/internal/anchored-popup.ts), applied before these styles.
 *
 * Closed: the host itself is display: none. A trigger's aria-describedby reference to a
 * directly referenced hidden element still includes its text, so the description is available
 * while closed; hiding only the inner popover would leave it empty (measured in Chromium,
 * Stage 4).
 *
 * Offset: a margin on the side facing the trigger, so the trigger's focus ring stays visible.
 * When the popup flips (`position-try-fallbacks: flip-block, flip-inline`), the browser swaps
 * the margins with it.
 *
 * Motion: the shared popup fade and scale (anchored-popup.ts), over --sta-tooltip-motion-duration.
 * The host's own \`display\` is transitioned too, so it stays shown until the closing fade ends;
 * it is out of flow, so nothing moves meanwhile. Reduced motion zeroes the duration.
 *
 * Colors: inverted (dark on a light page, light on a dark one), so the tooltip reads as a
 * separate layer. The border defaults to the background color, so it is invisible but keeps
 * its width; in forced colors it becomes the visible edge.
 *
 * Forced colors: Canvas background, CanvasText text and border, no shadow (the border carries
 * the edge). System colors are set only as token values (CLAUDE.md section 4).
 */
export const styles = css`
  /*
   * The tooltip is drawn in the top layer, placed from its trigger, so the host needs no place
   * in the page. Out of flow, it takes no flex or grid slot and adds no gap when it opens: in a
   * flex row with a gap, an open host moved its neighbors (found 2026-12-14). It is \`display:
   * none\` while closed, so its description still resolves (CLAUDE.md section 5, Tooltip).
   */
  :host {
    display: inline;
    position: absolute;
    transition-property: display;
    transition-duration: var(--_sta-popup-motion-duration);
    transition-behavior: allow-discrete;
    --_sta-popup-motion-duration: var(
      --sta-tooltip-motion-duration,
      var(--sta-motion-duration-short)
    );
  }

  :host(:not([open])),
  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    box-sizing: border-box;
    max-inline-size: var(--sta-tooltip-max-inline-size, var(--sta-popup-max-inline-size));
    overflow: visible;
    padding-block: var(--sta-tooltip-padding-block, var(--sta-space-1));
    padding-inline: var(--sta-tooltip-padding-inline, var(--sta-space-2));
    border-style: solid;
    border-width: var(--sta-tooltip-border-width, var(--sta-border-width));
    border-color: var(--sta-tooltip-border-color, var(--sta-color-surface-inverse));
    border-radius: var(--sta-tooltip-radius, var(--sta-radius-box));
    background-color: var(--sta-tooltip-bg, var(--sta-color-surface-inverse));
    color: var(--sta-tooltip-fg, var(--sta-color-text-inverse));
    box-shadow: var(--sta-tooltip-shadow, var(--sta-shadow-raised));
    font: inherit;
    letter-spacing: inherit;
    overflow-wrap: break-word;
  }

  [part='base'][data-placement='block-start'] {
    margin-block-end: var(--sta-tooltip-offset, var(--sta-space-1));
  }

  [part='base'][data-placement='block-end'] {
    margin-block-start: var(--sta-tooltip-offset, var(--sta-space-1));
  }

  [part='base'][data-placement='inline-start'] {
    margin-inline-end: var(--sta-tooltip-offset, var(--sta-space-1));
  }

  [part='base'][data-placement='inline-end'] {
    margin-inline-start: var(--sta-tooltip-offset, var(--sta-space-1));
  }

  @media (forced-colors: active) {
    :host {
      --sta-tooltip-bg: Canvas;
      --sta-tooltip-fg: CanvasText;
      --sta-tooltip-border-color: CanvasText;
      --sta-tooltip-shadow: none;
    }
  }
`;
