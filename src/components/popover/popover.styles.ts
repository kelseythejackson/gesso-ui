import { css } from 'lit';

/**
 * Styles for sta-popover. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4; values and contrast in popover.visual.md).
 * Positioning comes from `anchoredPopupStyles` (src/internal/anchored-popup.ts), applied before
 * these styles; this file adds the offset, the size caps (amendment V1), and the panel itself.
 *
 * The host stays in the page next to its trigger but draws nothing there: the panel is a
 * popover in the top layer, so the host is `display: contents`.
 *
 * Motion: the panel fades in and out over `--sta-popover-motion-duration`, which falls back to
 * `--sta-motion-duration-short` (0s under reduced motion). No movement. `overlay` and
 * `display` are transitioned so the fade shows on close where the engine supports it (CLAUDE.md
 * section 5, Toast row: Firefox closes at once).
 */
export const styles = css`
  :host {
    display: contents;
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    --_sta-popover-padding: var(--sta-popover-padding, var(--sta-space-4));
    --_sta-popover-ring-color: var(--sta-popover-focus-ring-color, var(--sta-focus-ring-color));
    box-sizing: border-box;
    flex-direction: column;
    /* Amendment V1: never wider than the viewport less the page margin on each side. */
    max-inline-size: min(
      var(--sta-popover-max-inline-size, var(--sta-popup-max-inline-size)),
      100vw - 2 * var(--sta-space-4)
    );
    /* In a position-area, 100% is the space on the panel's side; the body scrolls past it. */
    max-block-size: min(var(--sta-popover-max-block-size, var(--sta-popup-max-block-size)), 100%);
    overflow: hidden;
    padding: 0;
    border-style: solid;
    border-width: var(--sta-popover-border-width, var(--sta-border-width));
    border-color: var(--sta-popover-border-color, var(--sta-color-border));
    border-radius: var(--sta-popover-radius, var(--sta-radius-popup));
    background-color: var(--sta-popover-bg, var(--sta-color-surface-raised));
    color: var(--sta-popover-fg, var(--sta-color-text));
    box-shadow: var(--sta-popover-shadow, var(--sta-shadow-raised));
    font: inherit;
    letter-spacing: inherit;
    overflow-wrap: break-word;
    outline: none;
    --_sta-popup-motion-duration: var(
      --sta-popover-motion-duration,
      var(--sta-motion-duration-short)
    );
  }

  [part='base']:popover-open {
    display: flex;
  }

  /*
   * Amendment V1: the panel is centered on the trigger, and the engines shift a centered panel
   * that would cross the viewport's edge back inside it (anchor-center). Insetting the cross axis
   * of the position area by the page margin keeps it that far from the edge.
   */
  [part='base'][data-placement^='block'] {
    inset-inline: var(--sta-space-4);
  }

  [part='base'][data-placement^='inline'] {
    inset-block: var(--sta-space-4);
  }

  /* The gap from the trigger, on the anchor side; flipping swaps it with the panel. */
  [part='base'][data-placement='block-start'] {
    margin-block-end: var(--sta-popover-offset, var(--sta-space-1));
  }

  [part='base'][data-placement='block-end'] {
    margin-block-start: var(--sta-popover-offset, var(--sta-space-1));
  }

  [part='base'][data-placement='inline-start'] {
    margin-inline-end: var(--sta-popover-offset, var(--sta-space-1));
  }

  [part='base'][data-placement='inline-end'] {
    margin-inline-start: var(--sta-popover-offset, var(--sta-space-1));
  }

  /* The panel's own ring (decision E's last fallback), outside its edge, on the page. */
  [part='base']:focus-visible {
    outline: var(--sta-focus-ring-width) solid var(--_sta-popover-ring-color);
    outline-offset: var(--sta-focus-ring-offset);
  }

  [part='header'] {
    flex: none;
    padding-block: var(--_sta-popover-padding) 0;
    padding-inline: var(--_sta-popover-padding);
  }

  [part='header'][hidden] {
    display: none;
  }

  /* The heading is the author's element: only the browser's margins are removed (Dialog). */
  [part='header'] ::slotted(*) {
    margin: 0;
  }

  [part='body'] {
    flex: 1 1 auto;
    min-block-size: 0;
    overflow: auto;
    padding: var(--_sta-popover-padding);
  }

  [part='header']:not([hidden]) + [part='body'] {
    padding-block-start: var(--sta-popover-gap, var(--sta-space-2));
  }

  /* A scrolling body with nothing focusable is a Tab stop (scroll-region.ts); ring inside it. */
  [part='body']:focus {
    outline: none;
  }

  [part='body']:focus-visible {
    outline: var(--sta-focus-ring-width) solid var(--_sta-popover-ring-color);
    outline-offset: calc(-1 * var(--sta-focus-ring-width));
  }

  @media (forced-colors: active) {
    [part='base'] {
      --sta-popover-bg: Canvas;
      --sta-popover-fg: CanvasText;
      --sta-popover-border-color: CanvasText;
      --sta-popover-focus-ring-color: Highlight;
      /* Set directly, not through a token (CLAUDE.md section 5, Forced colors). */
      box-shadow: none;
    }
  }
`;
