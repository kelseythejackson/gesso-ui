import { css } from 'lit';

/**
 * Styles for gs-menubar and gs-menu. Every value is a component token with a semantic
 * fallback (CLAUDE.md section 4); system colors appear only as token values inside the
 * forced-colors blocks, except the menu's `box-shadow: none`, set directly (CLAUDE.md section 5,
 * Forced colors row). Logical properties only.
 *
 * The bar (decision M): a row of items (a column when vertical), with `--gs-menubar-*`
 * tokens for its background, gap, padding, border, and corners. Items keep Menu Button's item
 * styles; in the bar, an item in a row has its chevron pointing down (the item's `:state(in-row)`, set by the menubar).
 *
 * Menus reuse Menu Button's `--gs-menu-*` tokens (decision M): the same panel (padding,
 * border, corners, background, shadow) and separators, so one theme covers both. Each menu is a
 * popover anchored to its item: below it, aligned to its start, offset by `--gs-menu-offset`;
 * or (`:state(side)`) to its inline end, aligned to its top. It scrolls within
 * `--gs-menu-max-block-size` (default: the space available on its side).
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
    gap: var(--gs-menubar-gap, var(--gs-space-1));
    box-sizing: border-box;
    padding: var(--gs-menubar-padding, var(--gs-space-1));
    border: var(--gs-menubar-border-width, var(--gs-border-width)) solid
      var(--gs-menubar-border-color, var(--gs-color-border));
    border-radius: var(--gs-menubar-radius, var(--gs-radius-box));
    background-color: var(--gs-menubar-bg, var(--gs-color-surface));
    color: var(--gs-menu-fg, var(--gs-color-text));
  }

  :host([orientation='vertical']) [part='base'] {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
  }

  @media (forced-colors: active) {
    :host {
      --gs-menubar-border-color: CanvasText;
      --gs-menubar-bg: Canvas;
    }
  }
`;

export const menuStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    max-block-size: min(var(--gs-menu-max-block-size, 100dvh), 100%);
    overflow-y: auto;
    position-anchor: auto;
    position-try-fallbacks: flip-block, flip-inline;
    position-area: self-block-end span-self-inline-end;
    justify-self: self-start;
    inset: auto;
    margin: 0;
    margin-block-start: var(--gs-menu-offset, var(--gs-space-1));
    padding: var(--gs-menu-padding, var(--gs-space-1));
    border: var(--gs-border-width) solid var(--gs-menu-border-color, var(--gs-color-border-subtle));
    border-radius: var(--gs-menu-radius, var(--gs-radius-popup));
    background-color: var(--gs-menu-bg, var(--gs-color-surface));
    color: var(--gs-menu-fg, var(--gs-color-text));
    box-shadow: var(--gs-menu-shadow, none);
    font: inherit;
    font-weight: var(--gs-font-weight-normal);
    text-align: start;
    /* Motion: Menu Button's popup fade and scale (anchored-popup.ts), on the host, which is the
       popover; reduced motion zeroes the duration. */
    transition-property: opacity, scale, overlay, display;
    transition-duration: var(--gs-menu-motion-duration, var(--gs-motion-duration-short));
    transition-timing-function: var(--gs-motion-easing);
    transition-behavior: allow-discrete;
  }

  :host(:not(:popover-open)) {
    opacity: 0;
    scale: var(--gs-motion-overlay-scale);
  }

  @starting-style {
    :host(:popover-open) {
      opacity: 0;
      scale: var(--gs-motion-overlay-scale);
    }
  }

  :host(:state(side)) {
    position-area: self-inline-end span-self-block-end;
    justify-self: auto;
    align-self: self-start;
    margin-block-start: 0;
    margin-inline-start: var(--gs-menu-offset, var(--gs-space-1));
  }

  :host(:not([open])),
  :host([hidden]) {
    display: none;
  }

  /* A slotted <hr> is the separator (native role), as in Menu Button. */
  ::slotted(hr) {
    margin-block: var(--gs-space-1);
    margin-inline: var(--gs-space-0);
    border: none;
    border-block-start: var(--gs-border-width) solid
      var(--gs-menu-separator-color, var(--gs-color-border-subtle));
  }

  @media (forced-colors: active) {
    :host {
      --gs-menu-border-color: CanvasText;
      --gs-menu-separator-color: CanvasText;
      box-shadow: none;
    }
  }
`;
