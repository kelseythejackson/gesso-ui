import { css } from 'lit';

/**
 * Styles for gs-dialog. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4); system colors appear only inside the
 * forced-colors block. Logical properties only, so the close button sits at the inline end.
 *
 * Layout: the native <dialog> is a column of header, body, and footer while open (the UA keeps
 * it `display: none` while closed, so `display` is set only for `[open]`). The body scrolls; the
 * header and footer stay in place. The box never outgrows the viewport: its width is the smaller
 * of the token and the viewport minus `--gs-space-4` on each side, and its height is capped
 * the same way with `--gs-space-6`.
 *
 * Backdrop: `::backdrop` inherits custom properties from the dialog, so the token reaches it.
 *
 * Motion: the box fades in and grows from --gs-motion-overlay-scale, and the backdrop fades in,
 * over --gs-dialog-motion-duration; closing reverses it where the engine can transition
 * \`overlay\` and \`display\` (Chromium), and is instant elsewhere. Focus moves and events don't
 * wait for it. Reduced motion zeroes the duration (tokens.css). Drawer replaces the box's
 * motion with its slide.
 *
 * Forced colors: the shadow and the backdrop color are removed by the browser, so the box gets a
 * `CanvasText` border, set directly (not through a token an author could override; CLAUDE.md
 * section 5, Forced colors row).
 */
export const styles = css`
  :host {
    display: contents;
  }

  :host([hidden]) {
    display: none;
  }

  [part='dialog'] {
    box-sizing: border-box;
    inline-size: min(
      100% - 2 * var(--gs-space-4),
      var(--gs-dialog-inline-size, var(--gs-size-dialog))
    );
    max-inline-size: none;
    max-block-size: min(
      100dvh - 2 * var(--gs-space-6),
      var(--gs-dialog-max-block-size, 100dvh - 2 * var(--gs-space-6))
    );
    margin: auto;
    padding: var(--gs-space-0);
    border: var(--gs-border-width) solid var(--gs-dialog-border-color, transparent);
    border-radius: var(--gs-dialog-radius, var(--gs-radius-popup));
    background-color: var(--gs-dialog-bg, var(--gs-color-surface));
    color: var(--gs-dialog-fg, var(--gs-color-text));
    box-shadow: var(--gs-dialog-shadow, var(--gs-shadow-raised));
    overflow: hidden;
  }

  [part='dialog'][open] {
    display: flex;
    flex-direction: column;
  }

  [part='dialog'] {
    --_gs-dialog-duration: var(--gs-dialog-motion-duration, var(--gs-motion-duration-medium));
    transition-property: opacity, scale, overlay, display;
    transition-duration: var(--_gs-dialog-duration);
    transition-timing-function: var(--gs-motion-easing);
    transition-behavior: allow-discrete;
  }

  [part='dialog']:not([open]) {
    opacity: 0;
    scale: var(--gs-motion-overlay-scale);
  }

  @starting-style {
    [part='dialog'][open] {
      opacity: 0;
      scale: var(--gs-motion-overlay-scale);
    }
  }

  [part='dialog']::backdrop {
    background-color: var(--gs-dialog-backdrop, var(--gs-color-backdrop));
    transition-property: opacity, overlay, display;
    transition-duration: var(--_gs-dialog-duration);
    transition-timing-function: var(--gs-motion-easing);
    transition-behavior: allow-discrete;
  }

  [part='dialog']:not([open])::backdrop {
    opacity: 0;
  }

  @starting-style {
    [part='dialog'][open]::backdrop {
      opacity: 0;
    }
  }

  [part='header'] {
    display: flex;
    align-items: flex-start;
    gap: var(--gs-dialog-gap, var(--gs-space-4));
    padding: var(--gs-dialog-padding, var(--gs-space-6));
    padding-block-end: var(--gs-space-0);
  }

  [part='heading'] {
    flex: 1 1 auto;
    min-inline-size: var(--gs-space-0);
  }

  /* The author's heading keeps its level and size; only the browser's margins go. */
  [part='heading'] ::slotted(*) {
    margin: var(--gs-space-0);
  }

  [part='close-button'] {
    display: inline-grid;
    place-items: center;
    flex: none;
    box-sizing: border-box;
    min-inline-size: var(--gs-target-size-min);
    min-block-size: var(--gs-target-size-min);
    margin-block-start: calc(-1 * var(--gs-space-1));
    margin-inline-end: calc(-1 * var(--gs-space-1));
    padding: var(--gs-space-1);
    border: none;
    border-radius: var(--gs-radius-button);
    background-color: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
    transition-property: background-color;
    transition-duration: var(--gs-motion-duration-short);
    transition-timing-function: var(--gs-motion-easing);
  }

  [part='close-button'] svg {
    display: block;
    inline-size: var(--gs-control-size);
    block-size: var(--gs-control-size);
  }

  @media (hover: hover) {
    [part='close-button']:hover {
      background-color: var(--gs-color-surface-hover);
    }
  }

  [part='close-button']:focus-visible {
    outline-style: solid;
    outline-width: var(--gs-focus-ring-width);
    outline-color: var(--gs-dialog-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: var(--gs-focus-ring-offset);
  }

  [part='close-button']:focus:not(:focus-visible) {
    outline-style: none;
  }

  [part='body'] {
    flex: 1 1 auto;
    min-block-size: var(--gs-space-0);
    overflow: auto;
    padding-block: var(--gs-dialog-gap, var(--gs-space-4));
    padding-inline: var(--gs-dialog-padding, var(--gs-space-6));
  }

  /* The body is focusable only while it scrolls (keyboard scrolling); inset ring, since the
     dialog clips overflow. */
  [part='body']:focus-visible {
    outline-style: solid;
    outline-width: var(--gs-focus-ring-width);
    outline-color: var(--gs-dialog-focus-ring-color, var(--gs-focus-ring-color));
    outline-offset: calc(-1 * var(--gs-focus-ring-width));
  }

  [part='body']:focus:not(:focus-visible) {
    outline-style: none;
  }

  [part='body'] ::slotted(:first-child) {
    margin-block-start: var(--gs-space-0);
  }

  [part='body'] ::slotted(:last-child) {
    margin-block-end: var(--gs-space-0);
  }

  [part='footer'] {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--gs-space-2);
    padding: var(--gs-dialog-padding, var(--gs-space-6));
    padding-block-start: var(--gs-space-0);
  }

  /* An empty header or footer takes no space; the body then takes the full padding there. */
  [part='header'][hidden],
  [part='footer'][hidden] {
    display: none;
  }

  [part='header'][hidden] + [part='body'] {
    padding-block-start: var(--gs-dialog-padding, var(--gs-space-6));
  }

  [part='body']:has(+ [part='footer'][hidden]) {
    padding-block-end: var(--gs-dialog-padding, var(--gs-space-6));
  }

  @media (forced-colors: active) {
    [part='dialog'] {
      border-color: CanvasText;
      box-shadow: none;
    }
  }
`;
