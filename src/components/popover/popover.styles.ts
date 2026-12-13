import { css } from 'lit';

/**
 * Styles for gs-popover. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4; values and contrast in popover.visual.md).
 * Positioning comes from `anchoredPopupStyles` (src/internal/anchored-popup.ts), applied before
 * these styles; this file adds the offset, the size caps (amendment V1), and the panel itself.
 *
 * The host stays in the page next to its trigger but draws nothing there: the panel is a
 * popover in the top layer, so the host is `display: contents`.
 *
 * Motion: the panel fades in and out over `--gs-popover-motion-duration`, which falls back to
 * `--gs-motion-duration-short` (0s under reduced motion). No movement. `overlay` and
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
    --_gs-popover-padding: var(--gs-popover-padding, var(--gs-space-4));
    --_gs-popover-ring-color: var(--gs-popover-focus-ring-color, var(--gs-focus-ring-color));
    box-sizing: border-box;
    flex-direction: column;
    /* Amendment V1: never wider than the viewport less the page margin on each side. */
    max-inline-size: min(
      var(--gs-popover-max-inline-size, var(--gs-popup-max-inline-size)),
      100vw - 2 * var(--gs-space-4)
    );
    /* In a position-area, 100% is the space on the panel's side; the body scrolls past it. */
    max-block-size: min(var(--gs-popover-max-block-size, var(--gs-popup-max-block-size)), 100%);
    overflow: hidden;
    padding: 0;
    border-style: solid;
    border-width: var(--gs-popover-border-width, var(--gs-border-width));
    border-color: var(--gs-popover-border-color, var(--gs-color-border));
    border-radius: var(--gs-popover-radius, var(--gs-radius-popup));
    background-color: var(--gs-popover-bg, var(--gs-color-surface-raised));
    color: var(--gs-popover-fg, var(--gs-color-text));
    box-shadow: var(--gs-popover-shadow, var(--gs-shadow-raised));
    font: inherit;
    letter-spacing: inherit;
    overflow-wrap: break-word;
    outline: none;
    opacity: 1;
    transition-property: opacity, overlay, display;
    transition-duration: var(--gs-popover-motion-duration, var(--gs-motion-duration-short));
    transition-timing-function: var(--gs-motion-easing);
    transition-behavior: allow-discrete;
  }

  [part='base']:popover-open {
    display: flex;
  }

  [part='base']:not(:popover-open) {
    opacity: 0;
  }

  @starting-style {
    [part='base']:popover-open {
      opacity: 0;
    }
  }

  /*
   * Amendment V1: the panel is centered on the trigger, and the engines shift a centered panel
   * that would cross the viewport's edge back inside it (anchor-center). Insetting the cross axis
   * of the position area by the page margin keeps it that far from the edge.
   */
  [part='base'][data-placement^='block'] {
    inset-inline: var(--gs-space-4);
  }

  [part='base'][data-placement^='inline'] {
    inset-block: var(--gs-space-4);
  }

  /* The gap from the trigger, on the anchor side; flipping swaps it with the panel. */
  [part='base'][data-placement='block-start'] {
    margin-block-end: var(--gs-popover-offset, var(--gs-space-1));
  }

  [part='base'][data-placement='block-end'] {
    margin-block-start: var(--gs-popover-offset, var(--gs-space-1));
  }

  [part='base'][data-placement='inline-start'] {
    margin-inline-end: var(--gs-popover-offset, var(--gs-space-1));
  }

  [part='base'][data-placement='inline-end'] {
    margin-inline-start: var(--gs-popover-offset, var(--gs-space-1));
  }

  /* The panel's own ring (decision E's last fallback), outside its edge, on the page. */
  [part='base']:focus-visible {
    outline: var(--gs-focus-ring-width) solid var(--_gs-popover-ring-color);
    outline-offset: var(--gs-focus-ring-offset);
  }

  [part='header'] {
    flex: none;
    padding-block: var(--_gs-popover-padding) 0;
    padding-inline: var(--_gs-popover-padding);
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
    padding: var(--_gs-popover-padding);
  }

  [part='header']:not([hidden]) + [part='body'] {
    padding-block-start: var(--gs-popover-gap, var(--gs-space-2));
  }

  /* A scrolling body with nothing focusable is a Tab stop (scroll-region.ts); ring inside it. */
  [part='body']:focus {
    outline: none;
  }

  [part='body']:focus-visible {
    outline: var(--gs-focus-ring-width) solid var(--_gs-popover-ring-color);
    outline-offset: calc(-1 * var(--gs-focus-ring-width));
  }

  @media (forced-colors: active) {
    [part='base'] {
      --gs-popover-bg: Canvas;
      --gs-popover-fg: CanvasText;
      --gs-popover-border-color: CanvasText;
      --gs-popover-focus-ring-color: Highlight;
      /* Set directly, not through a token (CLAUDE.md section 5, Forced colors). */
      box-shadow: none;
    }
  }
`;
