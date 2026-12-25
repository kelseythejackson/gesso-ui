import { css } from 'lit';

/**
 * Styles for sta-menubar and sta-menu. Every value is a component token with a semantic
 * fallback (CLAUDE.md section 4); system colors appear only as token values inside the
 * forced-colors blocks, except the menu's `box-shadow: none`, set directly (CLAUDE.md section 5,
 * Forced colors row). Logical properties only.
 *
 * The bar (decision M): a row of items (a column when vertical), with `--sta-menubar-*`
 * tokens for its background, gap, padding, border, and corners. Items keep Menu Button's item
 * styles; in the bar, an item in a row has its chevron pointing down (the item's `:state(in-row)`, set by the menubar).
 *
 * Menus reuse Menu Button's `--sta-menu-*` tokens (decision M): the same panel (padding,
 * border, corners, background, shadow) and separators, so one theme covers both. Each menu is a
 * popover anchored to its item: below it, aligned to its start, offset by `--sta-menu-offset`;
 * or (`:state(side)`) to its inline end, aligned to its top. It scrolls within
 * `--sta-menu-max-block-size` (default: the space available on its side).
 *
 * Motion: none of their own (items ease their background, as in Menu Button).
 */
export const styles = css`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sta-menubar-gap, var(--sta-space-1));
    box-sizing: border-box;
    padding: var(--sta-menubar-padding, var(--sta-space-1));
    border: var(--sta-menubar-border-width, var(--sta-border-width)) solid
      var(--sta-menubar-border-color, var(--sta-color-border));
    border-radius: var(--sta-menubar-radius, var(--sta-radius-box));
    background-color: var(--sta-menubar-bg, var(--sta-color-surface));
    color: var(--sta-menu-fg, var(--sta-color-text));
  }

  :host([orientation='vertical']) [part='base'] {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
  }

  @media (forced-colors: active) {
    :host {
      --sta-menubar-border-color: CanvasText;
      --sta-menubar-bg: Canvas;
    }
  }
`;

export const menuStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    max-block-size: min(var(--sta-menu-max-block-size, 100dvh), 100%);
    overflow-y: auto;
    position-anchor: auto;
    position-try-fallbacks: flip-block, flip-inline;
    position-area: self-block-end span-self-inline-end;
    justify-self: self-start;
    inset: auto;
    margin: 0;
    margin-block-start: var(--sta-menu-offset, var(--sta-space-1));
    padding: var(--sta-menu-padding, var(--sta-space-1));
    border: var(--sta-border-width) solid
      var(--sta-menu-border-color, var(--sta-color-border-subtle));
    border-radius: var(--sta-menu-radius, var(--sta-radius-popup));
    background-color: var(--sta-menu-bg, var(--sta-color-surface));
    color: var(--sta-menu-fg, var(--sta-color-text));
    box-shadow: var(--sta-menu-shadow, none);
    font: inherit;
    font-weight: var(--sta-font-weight-normal);
    text-align: start;
    /* Motion: Menu Button's popup fade and scale (anchored-popup.ts), on the host, which is the
       popover; reduced motion zeroes the duration. */
    transition-property: opacity, scale, overlay, display;
    transition-duration: var(--sta-menu-motion-duration, var(--sta-motion-duration-short));
    transition-timing-function: var(--sta-motion-easing);
    transition-behavior: allow-discrete;
  }

  :host(:not(:popover-open)) {
    opacity: 0;
    scale: var(--sta-motion-overlay-scale);
  }

  @starting-style {
    :host(:popover-open) {
      opacity: 0;
      scale: var(--sta-motion-overlay-scale);
    }
  }

  :host(:state(side)) {
    position-area: self-inline-end span-self-block-end;
    justify-self: auto;
    align-self: self-start;
    margin-block-start: 0;
    margin-inline-start: var(--sta-menu-offset, var(--sta-space-1));
  }

  :host(:not([open])),
  :host([hidden]) {
    display: none;
  }

  /* A slotted <hr> is the separator (native role), as in Menu Button. */
  ::slotted(hr) {
    margin-block: var(--sta-space-1);
    margin-inline: var(--sta-space-0);
    border: none;
    border-block-start: var(--sta-border-width) solid
      var(--sta-menu-separator-color, var(--sta-color-border-subtle));
  }

  @media (forced-colors: active) {
    :host {
      --sta-menu-border-color: CanvasText;
      --sta-menu-separator-color: CanvasText;
      box-shadow: none;
    }
  }
`;
